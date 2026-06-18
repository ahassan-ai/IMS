import { IsString, IsUUID, IsDateString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const VERIFICATION_RESULTS = ['effective', 'partially_effective', 'ineffective'] as const;

export class CreateVerificationDto {
  @ApiProperty()
  @IsUUID()
  verifiedById: string;

  @ApiProperty()
  @IsDateString()
  verificationDate: string;

  @ApiProperty({ enum: VERIFICATION_RESULTS })
  @IsEnum(VERIFICATION_RESULTS)
  result: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comments?: string;
}
