import { IsString, IsOptional, IsBoolean, IsArray, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class WidgetConfigDto {
  @ApiProperty() @IsString() id: string;
  @ApiProperty() @IsString() title: string;
  @ApiProperty() @IsBoolean() visible: boolean;
  @ApiProperty() @IsString() type: string;
  @ApiPropertyOptional() @IsOptional() config?: Record<string, unknown>;
}

class GridLayoutItemDto {
  @ApiProperty() @IsString() i: string;
  @ApiProperty() @IsString() x: number;
  @ApiProperty() @IsString() y: number;
  @ApiProperty() @IsString() w: number;
  @ApiProperty() @IsString() h: number;
  @ApiPropertyOptional() @IsOptional() minW?: number;
  @ApiPropertyOptional() @IsOptional() minH?: number;
  @ApiPropertyOptional() @IsOptional() static?: boolean;
}

export class CreateDashboardLayoutDto {
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isDefault?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => WidgetConfigDto) widgets?: WidgetConfigDto[];
  @ApiPropertyOptional() @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => GridLayoutItemDto) layouts?: GridLayoutItemDto[];
}

export class UpdateDashboardLayoutDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isDefault?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => WidgetConfigDto) widgets?: WidgetConfigDto[];
  @ApiPropertyOptional() @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => GridLayoutItemDto) layouts?: GridLayoutItemDto[];
}
