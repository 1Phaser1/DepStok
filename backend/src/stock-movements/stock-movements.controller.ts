import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserRole, StockMovementType } from '../prisma/client';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync, unlink } from 'fs';
import { StockMovementsService } from './stock-movements.service';
import { CreateStockInDto } from './dto/create-stock-in.dto';
import { CreateStockOutDto } from './dto/create-stock-out.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { getUploadRoot } from '../common/storage-paths';

const allowedFileTypes = ['image/jpeg', 'image/png', 'application/pdf'];

const deliveryNoteUpload = {
  storage: diskStorage({
    destination: (_request, _file, callback) => {
      const uploadPath = join(getUploadRoot(), 'delivery-notes');
      if (!existsSync(uploadPath)) {
        mkdirSync(uploadPath, { recursive: true });
      }
      callback(null, uploadPath);
    },
    filename: (_request, file, callback) => {
      const safeName = file.originalname
        .replace(extname(file.originalname), '')
        .replace(/[^a-zA-Z0-9-_]/g, '-')
        .slice(0, 80);
      callback(null, `${Date.now()}-${safeName}${extname(file.originalname)}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (
    _request: unknown,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (!allowedFileTypes.includes(file.mimetype)) {
      callback(
        new BadRequestException('Sadece JPG, PNG veya PDF irsaliye yüklenebilir.'),
        false,
      );
      return;
    }
    callback(null, true);
  },
};

@Controller('stock-movements')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StockMovementsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Post('in')
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF)
  @UseInterceptors(FileInterceptor('deliveryNote', deliveryNoteUpload))
  async createIn(
    @Body() dto: CreateStockInDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    try {
      return await this.stockMovementsService.createIn(dto, file, user.id);
    } catch (error) {
      this.cleanupUploadedFile(file);
      throw error;
    }
  }

  @Post('out')
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF)
  @UseInterceptors(FileInterceptor('deliveryNote', deliveryNoteUpload))
  async createOut(
    @Body() dto: CreateStockOutDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    try {
      return await this.stockMovementsService.createOut(dto, file, user.id);
    } catch (error) {
      this.cleanupUploadedFile(file);
      throw error;
    }
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF, UserRole.MANAGER)
  findAll(
    @Query('type') type?: StockMovementType,
    @Query('productId') productId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.stockMovementsService.findAll({
      type,
      productId,
      startDate,
      endDate,
    });
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.WAREHOUSE_STAFF, UserRole.MANAGER)
  findOne(@Param('id') id: string) {
    return this.stockMovementsService.findOne(id);
  }

  private cleanupUploadedFile(file?: Express.Multer.File) {
    if (!file?.path) {
      return;
    }

    unlink(file.path, () => undefined);
  }
}
