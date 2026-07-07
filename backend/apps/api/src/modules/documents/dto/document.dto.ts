import { IsString, IsOptional, IsUUID, IsEnum, IsInt, IsDateString, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const DocumentStatus = {
  DRAFT: 'draft',
  REVIEW: 'review',
  APPROVED: 'approved',
  PUBLISHED: 'published',
  OBSOLETE: 'obsolete',
} as const;

export class CreateDocumentDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiProperty()
  @IsUUID()
  ownerId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  isoClauseId?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsUUID('4', { each: true })
  approverIds?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  issueDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  pageCount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  lastModifiedDate?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional({ description: 'ISO 7.5.2 - format (e.g. electronic, paper, hybrid)' })
  @IsOptional()
  @IsString()
  format?: string;

  @ApiPropertyOptional({ description: 'ISO 7.5.2 - media (e.g. pdf, word, excel, paper)' })
  @IsOptional()
  @IsString()
  media?: string;

  @ApiPropertyOptional({ description: 'ISO 7.5.2 - language (e.g. en, ar)' })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({ description: 'ISO 7.5.3.2 - retention period (e.g. 3 years, permanent)' })
  @IsOptional()
  @IsString()
  retentionPeriod?: string;
}

export class UpdateDocumentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  isoClauseId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  issueDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  pageCount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  lastModifiedDate?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  format?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  media?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  retentionPeriod?: string;
}

export class AddVersionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  changeSummary?: string;

  @ApiProperty()
  @IsUUID()
  createdById: string;
}

export class CreateLinkDto {
  @ApiProperty()
  @IsString()
  sourceType: string;

  @ApiProperty()
  @IsString()
  sourceId: string;
}

export class UpdateDocumentStatusDto {
  @ApiProperty({ enum: Object.values(DocumentStatus) })
  @IsEnum(DocumentStatus)
  status: string;
}

export class CreateDistributionDto {
  @ApiProperty()
  @IsUUID()
  documentId: string;

  @ApiProperty()
  @IsUUID()
  recipientId: string;

  @ApiProperty()
  @IsInt()
  distributedVersion: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CompareVersionsDto {
  @ApiProperty({ description: 'First version ID to compare' })
  @IsUUID()
  version1: string;

  @ApiProperty({ description: 'Second version ID to compare' })
  @IsUUID()
  version2: string;
}

export class DocumentRegistersQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
