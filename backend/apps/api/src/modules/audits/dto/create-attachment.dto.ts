import { IsString, IsOptional } from 'class-validator';

export class CreateAttachmentDto {
  @IsString()
  fileName: string;

  @IsString()
  fileType: string;

  @IsString()
  filePath: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  uploadedById?: string;
}
