import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateWarehouseLocationDto {
  @IsString({ message: 'Lokasyon adı zorunludur.' })
  @MinLength(2, { message: 'Lokasyon adı en az 2 karakter olmalıdır.' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Raf kodu metin olmalıdır.' })
  shelfCode?: string;

  @IsOptional()
  @IsString({ message: 'Açıklama metin olmalıdır.' })
  description?: string;
}
