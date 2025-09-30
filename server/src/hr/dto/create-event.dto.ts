import { IsArray, IsDateString, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateEventDto {
  @IsString() @MinLength(2) title: string;
  @IsEnum(['meeting','interview','training','holiday','deadline','other']) type: any;
  @IsEnum(['scheduled','completed','cancelled']) @IsOptional() status?: any;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsOptional() location?: string;
  @IsDateString() start: string;
  @IsDateString() end: string;
  @IsString() @IsOptional() organizer?: string;
  @IsArray() @IsOptional() attendees?: string[];
  @IsString() @IsOptional() color?: string;
}
