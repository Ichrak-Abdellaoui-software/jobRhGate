// server/src/hr/dto/create-employee.dto.ts
import { IsOptional, IsString, IsEmail } from 'class-validator';

export class CreateEmployeeDto {
  @IsString() name: string;
  @IsEmail() email: string;

  @IsOptional() @IsString() password?: string;       // si tu crées aussi un compte
  @IsOptional() @IsString() department?: string;
  @IsOptional() @IsString() designation?: string;
  @IsOptional() @IsString() salary?: string;         // string côté multipart, converti dans service
  @IsOptional() @IsString() dob?: string;            // YYYY-MM-DD
  @IsOptional() @IsString() startDate?: string;      // YYYY-MM-DD

  @IsOptional() @IsString() imageUrl?: string;       // rempli depuis le controller si avatar uploadé
}
