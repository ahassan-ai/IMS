import { PartialType } from '@nestjs/swagger';
import { CreateRootCauseAnalysisDto } from './create-root-cause-analysis.dto';

export class UpdateRootCauseAnalysisDto extends PartialType(CreateRootCauseAnalysisDto) {}
