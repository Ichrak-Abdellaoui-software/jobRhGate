// server/src/jobs/dto/create-job.dto.ts

import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsString, MinLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SalaryDto {
  @IsNumber() amount: number;
  @IsEnum(['EUR', 'USD', 'GBP', 'TND']) currency: 'EUR'|'USD'|'GBP'|'TND';
  @IsEnum(['hour','day','week','month','year']) period: 'hour'|'day'|'week'|'month'|'year';
  @IsBoolean() negotiable: boolean;
}

class LocationDto {
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() country?: string;
}

export class CreateJobDto {
  @IsString() @MinLength(3) title: string;
  @IsString() @MinLength(20) description: string;
  @IsEnum(['Full Time','Part Time','Contract','Internship','Temporary']) employmentType: string;

  @IsArray() @IsString({ each: true }) skills: string[];
  @IsArray() @IsString({ each: true }) tags: string[];

  @IsOptional() @ValidateNested() @Type(() => SalaryDto) salary?: SalaryDto;
  @IsOptional() @ValidateNested() @Type(() => LocationDto) location?: LocationDto;
}
