import { IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateMeDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsUrl() avatarUrl?: string;
}
