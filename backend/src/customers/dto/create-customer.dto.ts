import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateCustomerDto {
  @IsString({ message: 'Müşteri adı zorunludur.' })
  @MinLength(2, { message: 'Müşteri adı en az 2 karakter olmalıdır.' })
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
