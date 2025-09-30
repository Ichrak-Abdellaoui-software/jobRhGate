import { PartialType } from '@nestjs/mapped-types';
import { CreateEmployeeDto } from './create-employee.dto';
import { IsEnum, IsIn, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {
  @IsOptional() @IsEnum(['active','onleave'] as const)
  status?: 'active' | 'onleave';
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() department?: string;
  @IsOptional() @IsString() designation?: string;
  @IsOptional() @IsNumber() SalaryDto?: number;

  @IsOptional()
  @IsIn(['CDI','CDD','Freelance','Stage','Alternance'])
  contractType?: 'CDI' | 'CDD' | 'Freelance' | 'Stage' | 'Alternance';

  @IsOptional() @IsString() startDate?: string; // on reçoit une string côté API
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() notes?: string;
}
