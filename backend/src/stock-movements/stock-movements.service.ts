import {
  BadRequestException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, StockMovementType } from '../prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateStockInDto } from './dto/create-stock-in.dto';
import { CreateStockOutDto } from './dto/create-stock-out.dto';

type UploadedDeliveryNote = {
  filename: string;
  originalname: string;
  mimetype: string;
};

type MovementFilters = {
  type?: StockMovementType;
  productId?: string;
  startDate?: string;
  endDate?: string;
};

@Injectable()
export class StockMovementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async createIn(
    dto: CreateStockInDto,
    file: UploadedDeliveryNote | undefined,
    userId: string,
  ) {
    const movement = await this.prisma
      .$transaction(async (tx) => {
      const product = await tx.product.findFirst({
        where: { id: dto.productId, deletedAt: null },
      });

      if (!product) {
        throw new NotFoundException('Ürün bulunamadı.');
      }

      await tx.product.update({
        where: { id: product.id },
        data: { currentStock: { increment: dto.quantity } },
      });

        return tx.stockMovement.create({
          data: {
            productId: product.id,
            type: StockMovementType.IN,
            quantity: dto.quantity,
            supplierId: this.emptyToNull(dto.supplierId),
            userId,
            vehiclePlate: this.emptyToNull(dto.vehiclePlate),
            note: this.emptyToNull(dto.note),
            deliveryNote: file ? { create: this.createDeliveryNoteData(file) } : undefined,
          },
          include: this.movementInclude,
        });
      })
      .catch((error) => this.handleMovementError(error));

    await this.auditLogsService.create({
      userId,
      action: 'STOCK_IN',
      entity: 'StockMovement',
      entityId: movement.id,
      description: `${movement.product.brand} ${movement.product.model} için ${movement.quantity} adet stok girişi yapıldı.`,
    });

    return movement;
  }

  async createOut(
    dto: CreateStockOutDto,
    file: UploadedDeliveryNote | undefined,
    userId: string,
  ) {
    const movement = await this.prisma
      .$transaction(async (tx) => {
      const product = await tx.product.findFirst({
        where: { id: dto.productId, deletedAt: null },
      });

      if (!product) {
        throw new NotFoundException('Ürün bulunamadı.');
      }

      if (product.currentStock < dto.quantity) {
        throw new BadRequestException(
          `Stok çıkışı yapılamaz. Mevcut stok: ${product.currentStock}, istenen miktar: ${dto.quantity}.`,
        );
      }

      await tx.product.update({
        where: { id: product.id },
        data: { currentStock: { decrement: dto.quantity } },
      });

        return tx.stockMovement.create({
          data: {
            productId: product.id,
            type: StockMovementType.OUT,
            quantity: dto.quantity,
            customerId: this.emptyToNull(dto.customerId),
            userId,
            vehiclePlate: this.emptyToNull(dto.vehiclePlate),
            note: this.emptyToNull(dto.note),
            deliveryNote: file ? { create: this.createDeliveryNoteData(file) } : undefined,
          },
          include: this.movementInclude,
        });
      })
      .catch((error) => this.handleMovementError(error));

    await this.auditLogsService.create({
      userId,
      action: 'STOCK_OUT',
      entity: 'StockMovement',
      entityId: movement.id,
      description: `${movement.product.brand} ${movement.product.model} için ${movement.quantity} adet stok çıkışı yapıldı.`,
    });

    return movement;
  }

  findAll(filters: MovementFilters) {
    return this.prisma.stockMovement.findMany({
      where: {
        type: filters.type,
        productId: filters.productId || undefined,
        createdAt: this.dateRange(filters.startDate, filters.endDate),
      },
      orderBy: { createdAt: 'desc' },
      include: this.movementInclude,
    });
  }

  async findOne(id: string) {
    const movement = await this.prisma.stockMovement.findUnique({
      where: { id },
      include: this.movementInclude,
    });

    if (!movement) {
      throw new NotFoundException('Stok hareketi bulunamadı.');
    }

    return movement;
  }

  private createDeliveryNoteData(file: UploadedDeliveryNote) {
    return {
      fileUrl: `/uploads/delivery-notes/${file.filename}`,
      fileName: file.originalname,
      fileType: file.mimetype,
    };
  }

  private emptyToNull(value?: string) {
    if (value === undefined) {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
  }

  private dateRange(startDate?: string, endDate?: string) {
    if (!startDate && !endDate) {
      return undefined;
    }

    const range: Prisma.DateTimeFilter = {};
    if (startDate) {
      range.gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      range.lte = end;
    }
    return range;
  }

  private readonly movementInclude = {
    product: {
      include: {
        category: true,
        warehouseLocation: true,
      },
    },
    supplier: true,
    customer: true,
    deliveryNote: true,
    user: { select: { id: true, name: true, email: true, role: true } },
  };

  private handleMovementError(error: unknown): never {
    if (error instanceof HttpException) {
      throw error;
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      throw new BadRequestException(
        'Seçilen ürün, tedarikçi veya müşteri bulunamadı.',
      );
    }

    throw error;
  }
}
