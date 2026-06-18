import { PartialType } from '@nestjs/swagger';
import { CreateIsoStandardDto } from './create-iso-standard.dto';

export class UpdateIsoStandardDto extends PartialType(CreateIsoStandardDto) {}
