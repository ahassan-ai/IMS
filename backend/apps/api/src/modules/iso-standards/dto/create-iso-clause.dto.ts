import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateIsoClauseDto {
  @IsString()
  clauseNumber: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;
}
