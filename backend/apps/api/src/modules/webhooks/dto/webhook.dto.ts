import { IsString, IsOptional, IsBoolean, IsInt, IsArray, IsUrl, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWebhookDto {
  @ApiProperty() @IsString()
  name: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;

  @ApiProperty() @IsUrl({ require_tld: false })
  url: string;

  @ApiPropertyOptional({ default: 'POST' }) @IsOptional() @IsString()
  method?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  secret?: string;

  @ApiProperty({ type: [String] }) @IsArray()
  events: string[];

  @ApiPropertyOptional() @IsOptional()
  headers?: Record<string, string>;

  @ApiPropertyOptional({ default: true }) @IsOptional() @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ default: 3 }) @IsOptional() @IsInt() @Min(0) @Max(10)
  maxRetries?: number;

  @ApiPropertyOptional({ default: 30000 }) @IsOptional() @IsInt() @Min(1000) @Max(120000)
  timeoutMs?: number;
}

export class UpdateWebhookDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  name?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;

  @ApiPropertyOptional() @IsOptional() @IsUrl({ require_tld: false })
  url?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  method?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  secret?: string;

  @ApiPropertyOptional() @IsOptional() @IsArray()
  events?: string[];

  @ApiPropertyOptional() @IsOptional()
  headers?: Record<string, string>;

  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) @Max(10)
  maxRetries?: number;

  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1000) @Max(120000)
  timeoutMs?: number;
}

export class TestWebhookDto {
  @ApiProperty() @IsString()
  event: string;

  @ApiPropertyOptional()
  @IsOptional()
  payload?: Record<string, unknown>;
}

export enum WebhookEvent {
  AUDIT_CREATED = 'audit.created',
  AUDIT_UPDATED = 'audit.updated',
  AUDIT_COMPLETED = 'audit.completed',
  FINDING_CREATED = 'finding.created',
  FINDING_UPDATED = 'finding.updated',
  FINDING_CLOSED = 'finding.closed',
  NCR_CREATED = 'ncr.created',
  NCR_UPDATED = 'ncr.updated',
  NCR_CLOSED = 'ncr.closed',
  CAPA_CREATED = 'capa.created',
  CAPA_UPDATED = 'capa.updated',
  CAPA_CLOSED = 'capa.closed',
  DOCUMENT_CREATED = 'document.created',
  DOCUMENT_UPDATED = 'document.updated',
  DOCUMENT_APPROVED = 'document.approved',
  DOCUMENT_PUBLISHED = 'document.published',
  RISK_CREATED = 'risk.created',
  RISK_UPDATED = 'risk.updated',
  CERTIFICATE_CREATED = 'certificate.created',
  CERTIFICATE_EXPIRING = 'certificate.expiring',
  USER_CREATED = 'user.created',
  USER_UPDATED = 'user.updated',
  TRAINING_COMPLETED = 'training.completed',
}
