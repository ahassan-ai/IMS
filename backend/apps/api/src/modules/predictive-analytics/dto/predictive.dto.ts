import { IsString, IsOptional, IsDateString, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ForecastNcrTrendsDto {
  @ApiPropertyOptional({ description: 'Months to forecast (default: 6)' })
  @IsOptional()
  months?: number;

  @ApiPropertyOptional({ description: 'Department filter' })
  @IsOptional() @IsString()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Process area filter' })
  @IsOptional() @IsString()
  processArea?: string;
}

export class DetectNcrAnomaliesDto {
  @ApiPropertyOptional({ description: 'Start date (YYYY-MM-DD)' })
  @IsOptional() @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date (YYYY-MM-DD)' })
  @IsOptional() @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Department filter' })
  @IsOptional() @IsString()
  departmentId?: string;
}

export class DepartmentRiskPredictionDto {
  @ApiPropertyOptional({ description: 'Include NCR trends weight' })
  @IsOptional()
  includeHistoricalNcrs?: boolean;

  @ApiPropertyOptional({ description: 'Include audit findings weight' })
  @IsOptional()
  includeAuditFindings?: boolean;

  @ApiPropertyOptional({ description: 'Include risk register weight' })
  @IsOptional()
  includeRiskRegister?: boolean;
}

export class TrendAnalysisResultDto {
  period: string;
  totalNcrs: number;
  openNcrs: number;
  closedNcrs: number;
  avgClosureDays: number;
  byRiskLevel: Record<string, number>;
  byDepartment: Record<string, number>;
  byProcessArea: Record<string, number>;
}

export class ForecastDataPointDto {
  month: string;
  predicted: number;
  lowerBound?: number;
  upperBound?: number;
}

export class ForecastResultDto {
  forecast: ForecastDataPointDto[];
  confidence: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  changePercent: number;
  recommendations: string[];
}

export class AnomalyItemDto {
  id: string;
  ncrNumber: string;
  description: string;
  severity: string;
  riskLevel: string;
  zScore: number;
  reason: string;
}

export class AnomalyDetectionResultDto {
  anomalies: AnomalyItemDto[];
  summary: {
    totalAnalyzed: number;
    anomaliesFound: number;
    anomalyRate: number;
    commonPatterns: string[];
  };
}

export class DepartmentRiskDto {
  departmentId: string;
  departmentName: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  ncrCount: number;
  findingCount: number;
  avgClosureDays: number;
  trend: 'improving' | 'stable' | 'declining';
  factors: { name: string; contribution: number }[];
}

export class PredictiveSummaryDto {
  forecast: ForecastResultDto;
  anomalies: AnomalyDetectionResultDto;
  departmentRisks: DepartmentRiskDto[];
  trends: TrendAnalysisResultDto;
}
