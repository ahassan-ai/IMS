import { PartialType } from '@nestjs/swagger';
import { CreateIsoClauseDto } from './create-iso-clause.dto';

export class UpdateIsoClauseDto extends PartialType(CreateIsoClauseDto) {}
