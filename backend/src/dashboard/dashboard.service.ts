import { Injectable } from '@nestjs/common';
import { StockMovementType } from '../prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const [products, recentMovements, topOutgoingGroups] = await Promise.all([
      this.prisma.product.findMany({
        where: { deletedAt: null },
        include: { category: true, warehouseLocation: true },
      }),
      this.prisma.stockMovement.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          product: true,
          supplier: true,
          customer: true,
          user: { select: { id: true, name: true, email: true, role: true } },
          deliveryNote: true,
        },
      }),
      this.prisma.stockMovement.groupBy({
        by: ['productId'],
        where: { type: StockMovementType.OUT },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    const totalProducts = products.length;
    const totalStockQuantity = products.reduce(
      (total, product) => total + product.currentStock,
      0,
    );
    const criticalProducts = products.filter(
      (product) => product.currentStock <= product.minStock,
    );
    const criticalStockCount = criticalProducts.length;
    const totalStockValue = products.reduce(
      (total, product) => total + Number(product.price) * product.currentStock,
      0,
    );

    const topProductIds = topOutgoingGroups.map((group) => group.productId);
    const topProducts = await this.prisma.product.findMany({
      where: { id: { in: topProductIds } },
      include: { category: true },
    });

    const topOutgoingProducts = topOutgoingGroups.map((group) => {
      const product = topProducts.find((item) => item.id === group.productId);
      return {
        product,
        quantity: group._sum.quantity ?? 0,
      };
    });

    const stockByCategory = products.reduce<Record<string, number>>((acc, product) => {
      const name = product.category.name;
      acc[name] = (acc[name] ?? 0) + product.currentStock;
      return acc;
    }, {});

    return {
      totalProducts,
      productCount: totalProducts,
      totalStockQuantity,
      totalStock: totalStockQuantity,
      stockQuantity: totalStockQuantity,
      criticalStockCount,
      criticalStock: criticalStockCount,
      criticalProducts,
      totalStockValue,
      stockValue: totalStockValue,
      recentMovements,
      topOutgoingProducts,
      stockByCategory: Object.entries(stockByCategory).map(([name, value]) => ({
        name,
        value,
      })),
    };
  }
}
