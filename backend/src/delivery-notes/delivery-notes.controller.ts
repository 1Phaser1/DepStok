import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UserRole } from '../prisma/client';
import { DeliveryNotesService } from './delivery-notes.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('delivery-notes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DeliveryNotesController {
  constructor(private readonly deliveryNotesService: DeliveryNotesService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF, UserRole.MANAGER)
  findAll() {
    return this.deliveryNotesService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF, UserRole.MANAGER)
  findOne(@Param('id') id: string) {
    return this.deliveryNotesService.findOne(id);
  }
}
