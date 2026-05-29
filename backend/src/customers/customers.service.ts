import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  findAll() {
    return this.prisma.customer.findMany({ orderBy: { name: 'asc' } });
  }

  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException('Müşteri bulunamadı.');
    }
    return customer;
  }

  async create(dto: CreateCustomerDto, userId: string) {
    const customer = await this.prisma.customer.create({ data: dto });
    await this.auditLogsService.create({
      userId,
      action: 'CREATE',
      entity: 'Customer',
      entityId: customer.id,
      description: `${customer.name} müşterisi oluşturuldu.`,
    });
    return customer;
  }

  async update(id: string, dto: UpdateCustomerDto, userId: string) {
    await this.findOne(id);
    const customer = await this.prisma.customer.update({ where: { id }, data: dto });
    await this.auditLogsService.create({
      userId,
      action: 'UPDATE',
      entity: 'Customer',
      entityId: customer.id,
      description: `${customer.name} müşterisi güncellendi.`,
    });
    return customer;
  }

  async remove(id: string, userId: string) {
    const customer = await this.findOne(id);
    const movementCount = await this.prisma.stockMovement.count({
      where: { customerId: id },
    });

    if (movementCount > 0) {
      throw new BadRequestException(
        'Bu müşteriye bağlı stok hareketleri olduğu için silinemez.',
      );
    }

    const deleted = await this.prisma.customer.delete({ where: { id } });
    await this.auditLogsService.create({
      userId,
      action: 'DELETE',
      entity: 'Customer',
      entityId: customer.id,
      description: `${customer.name} müşterisi silindi.`,
    });
    return deleted;
  }
}
