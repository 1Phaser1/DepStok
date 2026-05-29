import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { CustomersModule } from './customers/customers.module';
import { StockMovementsModule } from './stock-movements/stock-movements.module';
import { DeliveryNotesModule } from './delivery-notes/delivery-notes.module';
import { WarehouseLocationsModule } from './warehouse-locations/warehouse-locations.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ReportsModule } from './reports/reports.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    CategoriesModule,
    SuppliersModule,
    CustomersModule,
    StockMovementsModule,
    DeliveryNotesModule,
    WarehouseLocationsModule,
    DashboardModule,
    ReportsModule,
    AuditLogsModule,
  ],
})
export class AppModule {}
