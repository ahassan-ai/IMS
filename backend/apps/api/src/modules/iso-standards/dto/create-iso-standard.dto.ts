import { IsString, IsOptional, IsIn } from 'class-validator';

export const IsoStandardStatuses = ['draft', 'published', 'active', 'archived', 'obsolete'] as const;

export class CreateIsoStandardDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsString()
  version: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(IsoStandardStatuses)
  status?: typeof IsoStandardStatuses[number];
}
