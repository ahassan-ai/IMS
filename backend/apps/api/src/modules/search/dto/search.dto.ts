import { IsString, IsOptional, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class SearchQueryDto {
  @ApiProperty({ description: 'Search query text' })
  @IsString()
  q: string;

  @ApiPropertyOptional({ enum: ['all', 'audits', 'findings', 'ncrs', 'capas', 'documents', 'risks', 'opportunities', 'compliance', 'knowledge'] })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class SearchResultDto {
  id: string;
  type: string;
  title: string;
  description: string;
  url: string;
  score: number;
  matchedFields?: string[];
  createdAt?: Date;
  updatedAt?: Date;
  metadata?: Record<string, unknown>;
}

export class SearchResponseDto {
  results: SearchResultDto[];
  total: number;
  page: number;
  limit: number;
  query: string;
  groupedResults: Record<string, SearchResultDto[]>;
}
