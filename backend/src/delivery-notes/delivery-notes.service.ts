import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DeliveryNotesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.deliveryNote.findMany({
      orderBy: { uploadedAt: 'desc' },
      include: {
        stockMovement: {
          include: {
            product: true,
            user: { select: { id: true, name: true, email: true, role: true } },
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const deliveryNote = await this.prisma.deliveryNote.findUnique({
      where: { id },
      include: {
        stockMovement: {
          include: {
            product: true,
            user: { select: { id: true, name: true, email: true, role: true } },
          },
        },
      },
    });

    if (!deliveryNote) {
      throw new NotFoundException('İrsaliye bulunamadı.');
    }

    return deliveryNote;
  }
}
