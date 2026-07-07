import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class DuplicateDto {
  @ApiPropertyOptional({ description: 'New name/title for the duplicated entity' })
  @IsOptional()
  @IsString()
  name?: string;
}
