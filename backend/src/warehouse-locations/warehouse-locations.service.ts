import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateWarehouseLocationDto } from './dto/create-warehouse-location.dto';
import { UpdateWarehouseLocationDto } from './dto/update-warehouse-location.dto';

@Injectable()
export class WarehouseLocationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  findAll() {
    return this.prisma.warehouseLocation.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
  }

  async findOne(id: string) {
    const location = await this.prisma.warehouseLocation.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!location) {
      throw new NotFoundException('Depo lokasyonu bulunamadı.');
    }

    return location;
  }

  async create(dto: CreateWarehouseLocationDto, userId: string) {
    const location = await this.prisma.warehouseLocation.create({ data: dto });
    await this.auditLogsService.create({
      userId,
      action: 'CREATE',
      entity: 'WarehouseLocation',
      entityId: location.id,
      description: `${location.name} depo lokasyonu oluşturuldu.`,
    });
    return location;
  }

  async update(id: string, dto: UpdateWarehouseLocationDto, userId: string) {
    await this.findOne(id);
    const location = await this.prisma.warehouseLocation.update({
      where: { id },
      data: dto,
    });
    await this.auditLogsService.create({
      userId,
      action: 'UPDATE',
      entity: 'WarehouseLocation',
      entityId: location.id,
      description: `${location.name} depo lokasyonu güncellendi.`,
    });
    return location;
  }

  async remove(id: string, userId: string) {
    const location = await this.findOne(id);

    if (location._count.products > 0) {
      throw new BadRequestException(
        'Bu lokasyona bağlı ürünler olduğu için silinemez.',
      );
    }

    const deleted = await this.prisma.warehouseLocation.delete({ where: { id } });
    await this.auditLogsService.create({
      userId,
      action: 'DELETE',
      entity: 'WarehouseLocation',
      entityId: deleted.id,
      description: `${deleted.name} depo lokasyonu silindi.`,
    });
    return deleted;
  }
}
