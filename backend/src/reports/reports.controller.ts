import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { StockMovementType, UserRole } from '../prisma/client';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('stock')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  stockReport() {
    return this.reportsService.stockReport();
  }

  @Get('movements')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  movementsReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('type') type?: StockMovementType,
  ) {
    return this.reportsService.movementsReport({ startDate, endDate, type });
  }
}
