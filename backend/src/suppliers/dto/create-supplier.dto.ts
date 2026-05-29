import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateSupplierDto {
  @IsString({ message: 'Tedarikçi adı zorunludur.' })
  @MinLength(2, { message: 'Tedarikçi adı en az 2 karakter olmalıdır.' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Telefon metin olmalıdır.' })
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'Adres metin olmalıdır.' })
  address?: string;
}
