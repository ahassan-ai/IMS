import { IsString, IsOptional, IsUUID, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UploadFileDto {
  @ApiProperty()
  @IsString()
  sourceType: string;

  @ApiProperty()
  @IsUUID()
  sourceId: string;

  @ApiProperty()
  @IsUUID()
  uploadedById: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fileName?: string;
}

export class AttachmentResponseDto {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  sourceType: string;
  sourceId: string;
  uploadedById: string;
  downloadUrl: string;
  createdAt: Date;
}
