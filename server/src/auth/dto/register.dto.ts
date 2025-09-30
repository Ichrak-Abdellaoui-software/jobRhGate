
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export type RegisterRole = 'jobseeker' | 'employer' | 'admin' | 'hr';

export class RegisterDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: ['jobseeker','employer','admin','hr'], default: 'jobseeker' })
  @IsIn(['jobseeker','employer','admin','hr'])
  role: RegisterRole;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  adminCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hrCode?: string;   // <-- ajoute cette ligne
}
