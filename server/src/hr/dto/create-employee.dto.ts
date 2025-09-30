import { IsOptional, IsString, IsEmail, IsNumber, IsEnum } from 'class-validator';

export class CreateEmployeeDto {
  @IsString() name: string;
  @IsEmail() email: string;

  @IsOptional() @IsString() password?: string;

  @IsOptional() @IsString() department?: string;
  @IsOptional() @IsString() designation?: string;

  // multipart => string, converti en number dans le service
  @IsOptional() @IsString() salary?: string;

  // dates en string (YYYY-MM-DD), converties en Date dans le service
  @IsOptional() @IsString() dob?: string;
  @IsOptional() @IsString() startDate?: string;

  // rempli côté controller si avatar uploadé
  @IsOptional() @IsString() imageUrl?: string;


  @IsOptional() @IsString() phone?: string;


  @IsOptional() @IsEnum(['active','onleave'] as const)
  status?: 'active' | 'onleave';
// ISO date
  @IsOptional() @IsString() manager?: string;
}
