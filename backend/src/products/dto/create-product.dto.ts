import { Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductDto {
  @IsString({ message: 'Marka zorunludur.' })
  @MinLength(2, { message: 'Marka en az 2 karakter olmalıdır.' })
  brand: string;

  @IsString({ message: 'Model zorunludur.' })
  @MinLength(2, { message: 'Model en az 2 karakter olmalıdır.' })
  model: string;

  @Type(() => Number)
  @IsInt({ message: 'BTU tam sayı olmalıdır.' })
  @Min(1, { message: 'BTU 0’dan büyük olmalıdır.' })
  btu: number;

  @IsOptional()
  @IsString({ message: 'Seri numarası metin olmalıdır.' })
  serialNumber?: string;

  @IsOptional()
  @IsString({ message: 'Barkod metin olmalıdır.' })
  barcode?: string;

  @IsString({ message: 'Kategori seçiniz.' })
  categoryId: string;

  @IsString({ message: 'Depo lokasyonu seçiniz.' })
  warehouseLocationId: string;

  @Type(() => Number)
  @IsInt({ message: 'Minimum stok tam sayı olmalıdır.' })
  @Min(0, { message: 'Minimum stok negatif olamaz.' })
  minStock: number;

  @Type(() => Number)
  @IsInt({ message: 'Mevcut stok tam sayı olmalıdır.' })
  @Min(0, { message: 'Mevcut stok negatif olamaz.' })
  currentStock: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'Fiyat sayı olmalıdır.' })
  @Min(0, { message: 'Fiyat negatif olamaz.' })
  price: number;

  @IsOptional()
  @IsString({ message: 'Açıklama metin olmalıdır.' })
  description?: string;
}
