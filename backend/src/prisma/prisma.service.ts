import {
  INestApplication,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient, UserRole } from './client';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
    if (process.env.DEPOSTOK_DESKTOP === 'true') {
      await this.ensureDesktopDatabase();
      await this.seedDesktopDatabase();
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async enableShutdownHooks(app: INestApplication) {
    process.once('beforeExit', async () => {
      await app.close();
    });
  }

  private async ensureDesktopDatabase() {
    const statements = [
      'PRAGMA foreign_keys = ON',
      `CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "password" TEXT NOT NULL,
        "role" TEXT NOT NULL DEFAULT 'WAREHOUSE_STAFF',
        "createdAt" DATETIME NOT NULL,
        "updatedAt" DATETIME NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS "Category" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS "Supplier" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "phone" TEXT,
        "email" TEXT,
        "address" TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS "Customer" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "phone" TEXT,
        "email" TEXT,
        "address" TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS "WarehouseLocation" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "shelfCode" TEXT,
        "description" TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS "Product" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "brand" TEXT NOT NULL,
        "model" TEXT NOT NULL,
        "btu" INTEGER NOT NULL,
        "serialNumber" TEXT,
        "barcode" TEXT,
        "categoryId" TEXT NOT NULL,
        "warehouseLocationId" TEXT NOT NULL,
        "minStock" INTEGER NOT NULL DEFAULT 0,
        "currentStock" INTEGER NOT NULL DEFAULT 0,
        "price" DECIMAL NOT NULL,
        "description" TEXT,
        "createdAt" DATETIME NOT NULL,
        "updatedAt" DATETIME NOT NULL,
        "deletedAt" DATETIME,
        CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
        CONSTRAINT "Product_warehouseLocationId_fkey" FOREIGN KEY ("warehouseLocationId") REFERENCES "WarehouseLocation" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS "StockMovement" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "productId" TEXT NOT NULL,
        "type" TEXT NOT NULL,
        "quantity" INTEGER NOT NULL,
        "supplierId" TEXT,
        "customerId" TEXT,
        "userId" TEXT NOT NULL,
        "vehiclePlate" TEXT,
        "note" TEXT,
        "createdAt" DATETIME NOT NULL,
        CONSTRAINT "StockMovement_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
        CONSTRAINT "StockMovement_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT "StockMovement_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT "StockMovement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS "DeliveryNote" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "stockMovementId" TEXT NOT NULL,
        "fileUrl" TEXT NOT NULL,
        "fileName" TEXT NOT NULL,
        "fileType" TEXT NOT NULL,
        "uploadedAt" DATETIME NOT NULL,
        CONSTRAINT "DeliveryNote_stockMovementId_fkey" FOREIGN KEY ("stockMovementId") REFERENCES "StockMovement" ("id") ON DELETE CASCADE ON UPDATE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS "AuditLog" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "userId" TEXT,
        "action" TEXT NOT NULL,
        "entity" TEXT NOT NULL,
        "entityId" TEXT,
        "description" TEXT,
        "createdAt" DATETIME NOT NULL,
        CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
      )`,
      'CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email")',
      'CREATE INDEX IF NOT EXISTS "User_role_idx" ON "User"("role")',
      'CREATE UNIQUE INDEX IF NOT EXISTS "Category_name_key" ON "Category"("name")',
      'CREATE UNIQUE INDEX IF NOT EXISTS "WarehouseLocation_name_key" ON "WarehouseLocation"("name")',
      'CREATE UNIQUE INDEX IF NOT EXISTS "Product_serialNumber_key" ON "Product"("serialNumber")',
      'CREATE UNIQUE INDEX IF NOT EXISTS "Product_barcode_key" ON "Product"("barcode")',
      'CREATE INDEX IF NOT EXISTS "Product_brand_idx" ON "Product"("brand")',
      'CREATE INDEX IF NOT EXISTS "Product_model_idx" ON "Product"("model")',
      'CREATE INDEX IF NOT EXISTS "Product_categoryId_idx" ON "Product"("categoryId")',
      'CREATE INDEX IF NOT EXISTS "Product_warehouseLocationId_idx" ON "Product"("warehouseLocationId")',
      'CREATE INDEX IF NOT EXISTS "Product_deletedAt_idx" ON "Product"("deletedAt")',
      'CREATE INDEX IF NOT EXISTS "StockMovement_productId_idx" ON "StockMovement"("productId")',
      'CREATE INDEX IF NOT EXISTS "StockMovement_type_idx" ON "StockMovement"("type")',
      'CREATE INDEX IF NOT EXISTS "StockMovement_createdAt_idx" ON "StockMovement"("createdAt")',
      'CREATE UNIQUE INDEX IF NOT EXISTS "DeliveryNote_stockMovementId_key" ON "DeliveryNote"("stockMovementId")',
      'CREATE INDEX IF NOT EXISTS "AuditLog_userId_idx" ON "AuditLog"("userId")',
      'CREATE INDEX IF NOT EXISTS "AuditLog_entity_idx" ON "AuditLog"("entity")',
      'CREATE INDEX IF NOT EXISTS "AuditLog_createdAt_idx" ON "AuditLog"("createdAt")',
    ];

    for (const statement of statements) {
      await this.$executeRawUnsafe(statement);
    }
  }

  private async seedDesktopDatabase() {
    const adminPassword = await bcrypt.hash('Admin123!', 12);

    await this.user.upsert({
      where: { email: 'admin@depostok.com' },
      update: {
        name: 'DepoStok Admin',
        role: UserRole.ADMIN,
      },
      create: {
        id: 'seed-admin',
        name: 'DepoStok Admin',
        email: 'admin@depostok.com',
        password: adminPassword,
        role: UserRole.ADMIN,
      },
    });

    await this.category.upsert({
      where: { id: 'seed-category-split' },
      update: { name: 'Split Klima' },
      create: { id: 'seed-category-split', name: 'Split Klima' },
    });

    await this.warehouseLocation.upsert({
      where: { id: 'seed-location-main-a1' },
      update: {
        name: 'Ana Depo',
        shelfCode: 'A-01',
        description: 'Varsayilan depo lokasyonu',
      },
      create: {
        id: 'seed-location-main-a1',
        name: 'Ana Depo',
        shelfCode: 'A-01',
        description: 'Varsayilan depo lokasyonu',
      },
    });
  }
}
