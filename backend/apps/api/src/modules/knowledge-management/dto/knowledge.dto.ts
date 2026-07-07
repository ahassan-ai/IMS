import { IsString, IsOptional, IsUUID, IsIn, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export const ARTICLE_TYPES = ['lesson_learned', 'best_practice', 'knowledge_base'] as const;
export const ARTICLE_STATUSES = ['draft', 'published', 'archived'] as const;

export class CreateKnowledgeArticleDto {
  @ApiProperty() @IsString()
  title: string;

  @ApiProperty({ enum: ARTICLE_TYPES }) @IsIn(ARTICLE_TYPES)
  type: string;

  @ApiProperty() @IsString()
  content: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  category?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  sourceType?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  sourceId?: string;

  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ enum: ARTICLE_STATUSES }) @IsOptional() @IsIn(ARTICLE_STATUSES)
  status?: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID()
  authorId?: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  standard?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  clause?: string;
}

export class UpdateKnowledgeArticleDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  title?: string;

  @ApiPropertyOptional({ enum: ARTICLE_TYPES }) @IsOptional() @IsIn(ARTICLE_TYPES)
  type?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  content?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  category?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  sourceType?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  sourceId?: string;

  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ enum: ARTICLE_STATUSES }) @IsOptional() @IsIn(ARTICLE_STATUSES)
  status?: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID()
  authorId?: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  standard?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  clause?: string;
}

export class KnowledgeArticleFilterDto extends PaginationDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  type?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  category?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  status?: string;
}