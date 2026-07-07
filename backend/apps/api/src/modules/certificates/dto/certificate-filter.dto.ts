import { IsOptional, IsString, IsUUID, IsIn, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CertificateFilterDto extends PaginationDto {
  @ApiPropertyOptional({ enum: ['active', 'expired', 'suspended', 'withdrawn'] })
  @IsOptional()
  @IsString()
  @IsIn(['active', 'expired', 'suspended', 'withdrawn'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  standardId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  issuingBody?: string;

  @ApiPropertyOptional({ description: 'Filter certificates expiring within N days' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  expiringWithinDays?: number;
}
