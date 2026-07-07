import { PartialType, OmitType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateFindingDto } from './create-finding.dto';

export class UpdateFindingDto extends PartialType(
  OmitType(CreateFindingDto, ['auditId', 'checklistResponseId'] as const),
) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;
}
