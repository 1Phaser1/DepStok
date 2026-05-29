import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) {
      throw new NotFoundException('Kategori bulunamadı.');
    }

    return category;
  }

  async create(dto: CreateCategoryDto, userId: string) {
    const category = await this.prisma.category.create({ data: dto });
    await this.auditLogsService.create({
      userId,
      action: 'CREATE',
      entity: 'Category',
      entityId: category.id,
      description: `${category.name} kategorisi oluşturuldu.`,
    });
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto, userId: string) {
    await this.findOne(id);
    const category = await this.prisma.category.update({ where: { id }, data: dto });
    await this.auditLogsService.create({
      userId,
      action: 'UPDATE',
      entity: 'Category',
      entityId: category.id,
      description: `${category.name} kategorisi güncellendi.`,
    });
    return category;
  }

  async remove(id: string, userId: string) {
    const category = await this.findOne(id);

    if (category._count.products > 0) {
      throw new BadRequestException(
        'Bu kategoriye bağlı ürünler olduğu için silinemez.',
      );
    }

    const deleted = await this.prisma.category.delete({ where: { id } });
    await this.auditLogsService.create({
      userId,
      action: 'DELETE',
      entity: 'Category',
      entityId: deleted.id,
      description: `${deleted.name} kategorisi silindi.`,
    });
    return deleted;
  }
}
