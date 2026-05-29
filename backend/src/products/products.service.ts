import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

type ProductFilters = {
  search?: string;
  categoryId?: string;
  warehouseLocationId?: string;
  lowStock?: string;
};

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(filters: ProductFilters) {
    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      categoryId: filters.categoryId || undefined,
      warehouseLocationId: filters.warehouseLocationId || undefined,
    };

    if (filters.search) {
      where.OR = [
        { brand: { contains: filters.search, mode: 'insensitive' } },
        { model: { contains: filters.search, mode: 'insensitive' } },
        { serialNumber: { contains: filters.search, mode: 'insensitive' } },
        { barcode: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const products = await this.prisma.product.findMany({
      where,
      orderBy: [{ brand: 'asc' }, { model: 'asc' }],
      include: {
        category: true,
        warehouseLocation: true,
      },
    });

    if (filters.lowStock === 'true') {
      return products.filter((product) => product.currentStock <= product.minStock);
    }

    return products;
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: true,
        warehouseLocation: true,
        stockMovements: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            supplier: true,
            customer: true,
            user: { select: { id: true, name: true, email: true, role: true } },
            deliveryNote: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı.');
    }

    return product;
  }

  async create(dto: CreateProductDto, userId: string) {
    try {
      const product = await this.prisma.product.create({
        data: this.normalizeData(dto) as Prisma.ProductUncheckedCreateInput,
        include: { category: true, warehouseLocation: true },
      });

      await this.auditLogsService.create({
        userId,
        action: 'CREATE',
        entity: 'Product',
        entityId: product.id,
        description: `${product.brand} ${product.model} ürünü oluşturuldu.`,
      });

      return product;
    } catch (error) {
      this.handleProductError(error);
    }
  }

  async update(id: string, dto: UpdateProductDto, userId: string) {
    await this.findOne(id);

    try {
      const product = await this.prisma.product.update({
        where: { id },
        data: this.normalizeData(dto) as Prisma.ProductUncheckedUpdateInput,
        include: { category: true, warehouseLocation: true },
      });

      await this.auditLogsService.create({
        userId,
        action: 'UPDATE',
        entity: 'Product',
        entityId: product.id,
        description: `${product.brand} ${product.model} ürünü güncellendi.`,
      });

      return product;
    } catch (error) {
      this.handleProductError(error);
    }
  }

  async remove(id: string, userId: string) {
    const product = await this.findOne(id);

    const deleted = await this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.auditLogsService.create({
      userId,
      action: 'SOFT_DELETE',
      entity: 'Product',
      entityId: deleted.id,
      description: `${product.brand} ${product.model} ürünü pasife alındı.`,
    });

    return deleted;
  }

  private normalizeData(dto: CreateProductDto | UpdateProductDto) {
    return {
      ...dto,
      serialNumber: this.emptyToNull(dto.serialNumber),
      barcode: this.emptyToNull(dto.barcode),
      description: this.emptyToNull(dto.description),
      price: dto.price === undefined ? undefined : new Prisma.Decimal(dto.price),
    };
  }

  private emptyToNull(value?: string) {
    if (value === undefined) {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
  }

  private handleProductError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new BadRequestException(
        'Seri numarası veya barkod başka bir üründe kullanılıyor.',
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      throw new BadRequestException(
        'Seçilen kategori veya depo lokasyonu bulunamadı.',
      );
    }

    throw error;
  }
}
