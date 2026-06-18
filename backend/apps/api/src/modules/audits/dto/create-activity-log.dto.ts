import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateActivityLogDto {
  @IsString()
  action: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  performedById?: string;

  @IsString()
  @IsOptional()
  details?: string;
}
