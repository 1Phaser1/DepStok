import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: this.safeUserSelect,
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: this.safeUserSelect,
    });

    if (!user) {
      throw new NotFoundException('Kullanıcı bulunamadı.');
    }

    return user;
  }

  async create(dto: CreateUserDto, actorId: string) {
    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (exists) {
      throw new BadRequestException('Bu e-posta adresi zaten kullanılıyor.');
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: await bcrypt.hash(dto.password, 12),
        role: dto.role,
      },
      select: this.safeUserSelect,
    });

    await this.auditLogsService.create({
      userId: actorId,
      action: 'CREATE',
      entity: 'User',
      entityId: user.id,
      description: `${user.email} kullanıcısı oluşturuldu.`,
    });

    return user;
  }

  async update(id: string, dto: UpdateUserDto, actorId: string) {
    await this.findOne(id);

    const data = {
      ...dto,
      password: dto.password ? await bcrypt.hash(dto.password, 12) : undefined,
    };

    const user = await this.prisma.user.update({
      where: { id },
      data,
      select: this.safeUserSelect,
    });

    await this.auditLogsService.create({
      userId: actorId,
      action: 'UPDATE',
      entity: 'User',
      entityId: user.id,
      description: `${user.email} kullanıcısı güncellendi.`,
    });

    return user;
  }

  async remove(id: string, actorId: string) {
    await this.findOne(id);

    if (id === actorId) {
      throw new BadRequestException('Kendi kullanıcınızı silemezsiniz.');
    }

    const movementCount = await this.prisma.stockMovement.count({
      where: { userId: id },
    });

    if (movementCount > 0) {
      throw new BadRequestException(
        'Bu kullanıcıya bağlı stok hareketleri olduğu için silinemez.',
      );
    }

    const user = await this.prisma.user.delete({
      where: { id },
      select: this.safeUserSelect,
    });

    await this.auditLogsService.create({
      userId: actorId,
      action: 'DELETE',
      entity: 'User',
      entityId: user.id,
      description: `${user.email} kullanıcısı silindi.`,
    });

    return user;
  }

  private readonly safeUserSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    createdAt: true,
    updatedAt: true,
  };
}
