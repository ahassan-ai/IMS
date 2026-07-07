import { IsOptional, IsInt, Min, Max, IsString, IsEnum, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum PaginationMode {
  OFFSET = 'offset',
  CURSOR = 'cursor',
}

export class PaginationDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  limit?: number = 10;

  @ApiPropertyOptional({ enum: PaginationMode, default: PaginationMode.OFFSET })
  @IsOptional()
  @IsEnum(PaginationMode)
  mode?: PaginationMode = PaginationMode.OFFSET;

  @ApiPropertyOptional({ description: 'Cursor for cursor-based pagination (value of the last item\'s sortBy field)' })
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiPropertyOptional({ description: 'Direction for cursor-based pagination' })
  @IsOptional()
  @IsString()
  direction?: 'forward' | 'backward' = 'forward';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({ enum: SortOrder, default: SortOrder.DESC })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.DESC;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Comma-separated field names to include in response' })
  @IsOptional()
  @IsString()
  fields?: string;

  @ApiPropertyOptional({ description: 'Comma-separated relation names to eager load' })
  @IsOptional()
  @IsString()
  include?: string;

  @ApiPropertyOptional({ default: false, description: 'Include soft-deleted records' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  withDeleted?: boolean;
}

export class PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    mode: PaginationMode;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
    nextCursor?: string;
    previousCursor?: string;
  };

  static from<T>(data: T[], total: number, page: number, limit: number, extras?: Partial<PaginatedResult<T>['meta']>): PaginatedResult<T> {
    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        mode: PaginationMode.OFFSET,
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
        ...extras,
      },
    };
  }
}
