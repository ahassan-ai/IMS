import { IsString, IsIn, IsObject, IsOptional } from 'class-validator';

export class CreateRootCauseAnalysisDto {
  @IsString()
  @IsIn(['ncr', 'finding', 'capa', 'audit'])
  sourceType: string;

  @IsString()
  sourceId: string;

  @IsString()
  @IsIn(['5_whys', 'fishbone', 'pareto', 'fmea', 'risk_based'])
  method: string;

  @IsObject()
  analysisData: Record<string, unknown>;

  @IsOptional()
  @IsString()
  conclusion?: string;
}
