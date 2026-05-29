import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateStockInDto {
  @IsString({ message: 'Ürün seçiniz.' })
  productId: string;

  @Type(() => Number)
  @IsInt({ message: 'Miktar tam sayı olmalıdır.' })
  @Min(1, { message: 'Miktar en az 1 olmalıdır.' })
  quantity: number;

  @IsOptional()
  @IsString({ message: 'Tedarikçi bilgisi metin olmalıdır.' })
  supplierId?: string;

  @IsOptional()
  @IsString({ message: 'Araç plakası metin olmalıdır.' })
  vehiclePlate?: string;

  @IsOptional()
  @IsString({ message: 'Not metin olmalıdır.' })
  note?: string;
}
