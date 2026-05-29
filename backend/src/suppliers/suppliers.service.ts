import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  findAll() {
    return this.prisma.supplier.findMany({ orderBy: { name: 'asc' } });
  }

  async findOne(id: string) {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
    if (!supplier) {
      throw new NotFoundException('Tedarikçi bulunamadı.');
    }
    return supplier;
  }

  async create(dto: CreateSupplierDto, userId: string) {
    const supplier = await this.prisma.supplier.create({ data: dto });
    await this.auditLogsService.create({
      userId,
      action: 'CREATE',
      entity: 'Supplier',
      entityId: supplier.id,
      description: `${supplier.name} tedarikçisi oluşturuldu.`,
    });
    return supplier;
  }

  async update(id: string, dto: UpdateSupplierDto, userId: string) {
    await this.findOne(id);
    const supplier = await this.prisma.supplier.update({ where: { id }, data: dto });
    await this.auditLogsService.create({
      userId,
      action: 'UPDATE',
      entity: 'Supplier',
      entityId: supplier.id,
      description: `${supplier.name} tedarikçisi güncellendi.`,
    });
    return supplier;
  }

  async remove(id: string, userId: string) {
    const supplier = await this.findOne(id);
    const movementCount = await this.prisma.stockMovement.count({
      where: { supplierId: id },
    });

    if (movementCount > 0) {
      throw new BadRequestException(
        'Bu tedarikçiye bağlı stok hareketleri olduğu için silinemez.',
      );
    }

    const deleted = await this.prisma.supplier.delete({ where: { id } });
    await this.auditLogsService.create({
      userId,
      action: 'DELETE',
      entity: 'Supplier',
      entityId: supplier.id,
      description: `${supplier.name} tedarikçisi silindi.`,
    });
    return deleted;
  }
}
