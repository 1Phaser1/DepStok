import { Injectable } from '@nestjs/common';
import { Prisma, StockMovementType } from '../prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type ReportFilters = {
  startDate?: string;
  endDate?: string;
  type?: StockMovementType;
};

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async stockReport() {
    const products = await this.prisma.product.findMany({
      where: { deletedAt: null },
      orderBy: [{ brand: 'asc' }, { model: 'asc' }],
      include: { category: true, warehouseLocation: true },
    });

    const totalStockQuantity = products.reduce(
      (total, product) => total + product.currentStock,
      0,
    );
    const totalStockValue = products.reduce(
      (total, product) => total + Number(product.price) * product.currentStock,
      0,
    );

    return {
      totalStockQuantity,
      totalStockValue,
      criticalProducts: products.filter(
        (product) => product.currentStock <= product.minStock,
      ),
      products: products.map((product) => ({
        ...product,
        stockValue: Number(product.price) * product.currentStock,
      })),
    };
  }

  async movementsReport(filters: ReportFilters) {
    const movements = await this.prisma.stockMovement.findMany({
      where: {
        type: filters.type,
        createdAt: this.dateRange(filters.startDate, filters.endDate),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        product: { include: { category: true, warehouseLocation: true } },
        supplier: true,
        customer: true,
        deliveryNote: true,
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    const totalIn = movements
      .filter((movement) => movement.type === StockMovementType.IN)
      .reduce((total, movement) => total + movement.quantity, 0);
    const totalOut = movements
      .filter((movement) => movement.type === StockMovementType.OUT)
      .reduce((total, movement) => total + movement.quantity, 0);

    return {
      totalIn,
      totalOut,
      movementCount: movements.length,
      movements,
    };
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
}
