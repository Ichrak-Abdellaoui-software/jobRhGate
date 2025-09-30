import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateApplicationStatusDto {
  @IsIn(['pending', 'accepted', 'rejected'])
  status: 'pending'|'accepted'|'rejected';

  @IsOptional()
  @IsString()
  note?: string;
}
