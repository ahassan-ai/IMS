import { IsString, IsOptional, IsBoolean } from 'class-validator';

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
  @IsBoolean()
  isActive?: boolean;
}
