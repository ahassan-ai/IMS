import { IsString, IsUUID, IsOptional, IsDateString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ROOT_CAUSE_METHODS } from './create-ncr.dto';

export class CreateInvestigationDto {
  @ApiProperty()
  @IsUUID()
  investigatorId: string;

  @ApiProperty()
  @IsString()
  @MinLength(20)
  investigationDetails: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  findings?: string;

  @ApiProperty()
  @IsDateString()
  submittedDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  approvedById?: string;
}
