import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateCapaDto } from './create-capa.dto';

export class UpdateCapaDto extends PartialType(
  OmitType(CreateCapaDto, ['ncrId'] as const),
) {}
