import { IsString, IsOptional, IsBoolean, IsInt, Min, Max, IsArray, IsUUID, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateApiKeyDto {
  @ApiProperty() @IsString()
  name: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;

  @ApiPropertyOptional({ default: 100 }) @IsOptional() @IsInt() @Min(1) @Max(10000)
  rateLimitPerMinute?: number;

  @ApiPropertyOptional() @IsOptional() @IsArray()
  allowedIpAddresses?: string[];

  @ApiPropertyOptional() @IsOptional() @IsArray()
  allowedEndpoints?: string[];

  @ApiPropertyOptional() @IsOptional() @IsDateString()
  expiresAt?: string;
}

export class UpdateApiKeyDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  name?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string;

  @ApiPropertyOptional() @IsOptional() @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) @Max(10000)
  rateLimitPerMinute?: number;

  @ApiPropertyOptional() @IsOptional() @IsArray()
  allowedIpAddresses?: string[];

  @ApiPropertyOptional() @IsOptional() @IsArray()
  allowedEndpoints?: string[];

  @ApiPropertyOptional() @IsOptional() @IsDateString()
  expiresAt?: string;
}

export class ApiKeyResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() key: string;
  @ApiProperty() name: string;
  @ApiPropertyOptional() description?: string;
  @ApiProperty() isActive: boolean;
  @ApiProperty() rateLimitPerMinute: number;
  @ApiPropertyOptional() allowedIpAddresses?: string[];
  @ApiPropertyOptional() allowedEndpoints?: string[];
  @ApiPropertyOptional() createdById?: string;
  @ApiPropertyOptional() expiresAt?: Date;
  @ApiPropertyOptional() lastUsedAt?: Date;
  @ApiProperty() createdAt: Date;
}

export class PublicApiQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  search?: string;

  @ApiPropertyOptional({ default: 1 }) @IsOptional() @IsInt() @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 10 }) @IsOptional() @IsInt() @Min(1) @Max(100)
  limit?: number = 10;
}
