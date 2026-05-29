import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '../prisma/client';
import { WarehouseLocationsService } from './warehouse-locations.service';
import { CreateWarehouseLocationDto } from './dto/create-warehouse-location.dto';
import { UpdateWarehouseLocationDto } from './dto/update-warehouse-location.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';

@Controller('warehouse-locations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WarehouseLocationsController {
  constructor(
    private readonly warehouseLocationsService: WarehouseLocationsService,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF, UserRole.MANAGER)
  findAll() {
    return this.warehouseLocationsService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF, UserRole.MANAGER)
  findOne(@Param('id') id: string) {
    return this.warehouseLocationsService.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF)
  create(
    @Body() dto: CreateWarehouseLocationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.warehouseLocationsService.create(dto, user.id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateWarehouseLocationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.warehouseLocationsService.update(id, dto, user.id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.warehouseLocationsService.remove(id, user.id);
  }
}
