import { IsString, IsOptional, IsUUID, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;
export const LIKELIHOOD_LEVELS = ['rare', 'unlikely', 'possible', 'likely', 'almost_certain'] as const;
export const IMPACT_LEVELS = ['insignificant', 'minor', 'moderate', 'major', 'catastrophic'] as const;

const likelihoodScore: Record<string, number> = {
  rare: 1, unlikely: 2, possible: 3, likely: 4, almost_certain: 5,
};
const impactScore: Record<string, number> = {
  insignificant: 1, minor: 2, moderate: 3, major: 4, catastrophic: 5,
};

export function calculateRiskLevel(likelihood: string, impact: string): string {
  const score = (likelihoodScore[likelihood] || 1) * (impactScore[impact] || 1);
  if (score >= 20) return 'critical';
  if (score >= 12) return 'high';
  if (score >= 6) return 'medium';
  return 'low';
}

export class CreateRiskDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsString()
  riskCategory: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceId?: string;

  @ApiProperty({ enum: LIKELIHOOD_LEVELS })
  @IsIn(LIKELIHOOD_LEVELS)
  likelihood: string;

  @ApiProperty({ enum: IMPACT_LEVELS })
  @IsIn(IMPACT_LEVELS)
  impact: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  treatmentStrategy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(LIKELIHOOD_LEVELS)
  residualLikelihood?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(IMPACT_LEVELS)
  residualImpact?: string;

  @ApiProperty()
  @IsUUID()
  ownerId: string;
}

export class UpdateRiskDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  riskCategory?: string;

  @ApiPropertyOptional({ enum: LIKELIHOOD_LEVELS })
  @IsOptional()
  @IsIn(LIKELIHOOD_LEVELS)
  likelihood?: string;

  @ApiPropertyOptional({ enum: IMPACT_LEVELS })
  @IsOptional()
  @IsIn(IMPACT_LEVELS)
  impact?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  treatmentStrategy?: string;

  @ApiPropertyOptional({ enum: LIKELIHOOD_LEVELS })
  @IsOptional()
  @IsIn(LIKELIHOOD_LEVELS)
  residualLikelihood?: string;

  @ApiPropertyOptional({ enum: IMPACT_LEVELS })
  @IsOptional()
  @IsIn(IMPACT_LEVELS)
  residualImpact?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;
}

export class CreateOpportunityDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  potentialBenefit?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  actionPlan?: string;

  @ApiProperty()
  @IsUUID()
  ownerId: string;
}

export class CreateComplianceObligationDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  regulatoryBody?: string;

  @ApiProperty()
  @IsUUID()
  clauseId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  complianceStatus?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  evidenceUrl?: string;

  @ApiProperty()
  @IsUUID()
  ownerId: string;

  @ApiPropertyOptional()
  @IsOptional()
  dueDate?: string;
}

export class EscalateRiskDto {
  @ApiProperty()
  @IsUUID()
  escalatedToId: string;

  @ApiProperty()
  @IsString()
  reason: string;

  @ApiProperty()
  @IsUUID()
  escalatedById: string;
}

export class LinkFindingDto {
  @ApiProperty()
  @IsUUID()
  findingId: string;
}
