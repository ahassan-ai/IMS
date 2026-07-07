import { IsString, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAuditRiskDto {
  @ApiProperty()
  @IsString()
  riskDescription: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  likelihood?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  impact?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  mitigation?: string;
}
