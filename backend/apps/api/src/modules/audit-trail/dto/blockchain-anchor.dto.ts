import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class BlockchainAnchorFilterDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  auditTrailId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isAnchored?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  blockchainNetwork?: string;
}

export class VerifyBlockchainAnchorDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hash?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  auditTrailId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  blockchainTxId?: string;
}
