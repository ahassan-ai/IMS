import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateRiskDto {
  @IsString()
  description: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  likelihood?: string;

  @IsString()
  @IsOptional()
  impact?: string;

  @IsString()
  @IsOptional()
  mitigation?: string;
}
