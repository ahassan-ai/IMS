import { IsArray, IsString, IsIn, ArrayNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

const VALID_STATUSES = ['active', 'expired', 'suspended', 'withdrawn'] as const;

export class BulkUpdateStatusDto {
  @ApiProperty({ description: 'Array of certificate IDs' })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  ids: string[];

  @ApiProperty({ description: 'New status', enum: VALID_STATUSES })
  @IsString()
  @IsIn(VALID_STATUSES)
  status: string;
}
