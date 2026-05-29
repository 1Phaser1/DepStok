import { IsString, MinLength } from 'class-validator';

export class CreateCategoryDto {
  @IsString({ message: 'Kategori adı zorunludur.' })
  @MinLength(2, { message: 'Kategori adı en az 2 karakter olmalıdır.' })
  name: string;
}
