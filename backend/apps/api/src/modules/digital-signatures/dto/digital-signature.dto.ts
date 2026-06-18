import { IsString, IsOptional, IsUUID, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const SIGNATURE_TYPES = ['approval', 'acknowledgement', 'witness', 'review', 'closure'] as const;

export class CreateDigitalSignatureDto {
  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiProperty()
  @IsString()
  sourceType: string;

  @ApiProperty()
  @IsString()
  sourceId: string;

  @ApiProperty()
  @IsString()
  signatureData: string;

  @ApiProperty({ enum: SIGNATURE_TYPES })
  @IsIn(SIGNATURE_TYPES)
  signatureType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ipAddress?: string;
}

export class DigitalSignatureFilterDto {
  @ApiProperty()
  @IsString()
  sourceType: string;

  @ApiProperty()
  @IsString()
  sourceId: string;
}
