import { IsArray, IsBoolean, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SalaryDto {
  @IsNumber() amount: number;
  @IsIn(['EUR','USD','GBP','TND']) currency: 'EUR'|'USD'|'GBP'|'TND';
  @IsIn(['hour','day','week','month','year']) period: 'hour'|'day'|'week'|'month'|'year';
  @IsOptional() @IsBoolean() negotiable?: boolean;
}

class LocationDto {
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() country?: string;
  
}

export class CreateHrJobDto {
  @IsString() @IsNotEmpty() title: string;
  @IsString() @IsNotEmpty() description: string;

  @IsString()
  @IsIn(['Full Time','Part Time','Contract','Internship','Temporary'])
  employmentType: string;
  department?: string;

  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) skills?: string[];

  @IsOptional() @ValidateNested() @Type(() => SalaryDto) salary?: SalaryDto;
  @IsOptional() @ValidateNested() @Type(() => LocationDto) location?: LocationDto;
}
