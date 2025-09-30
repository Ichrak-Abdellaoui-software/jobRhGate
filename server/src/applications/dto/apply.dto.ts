import { ApiProperty } from '@nestjs/swagger';

export class ApplyDto {
  @ApiProperty({ type: 'string', format: 'binary', required: false })
  cv?: any;

  @ApiProperty({ required: false })
  message?: string;
}
