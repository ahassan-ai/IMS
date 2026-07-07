import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateSystemSettingsDto {
  @IsOptional()
  @IsString()
  smtp_host?: string;

  @IsOptional()
  @IsString()
  smtp_port?: string;

  @IsOptional()
  @IsString()
  smtp_user?: string;

  @IsOptional()
  @IsString()
  smtp_pass?: string;

  @IsOptional()
  @IsString()
  smtp_from?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(3650)
  data_retention_days?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(3650)
  audit_log_retention_days?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(1440)
  session_timeout_minutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  max_login_attempts?: number;
}
