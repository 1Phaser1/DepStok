import { UserRole } from '../../prisma/client';
import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString({ message: 'Ad soyad alanı zorunludur.' })
  name: string;

  @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
  email: string;

  @IsString({ message: 'Şifre metin olmalıdır.' })
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır.' })
  password: string;

  @IsEnum(UserRole, { message: 'Geçerli bir rol seçiniz.' })
  role: UserRole;
}
