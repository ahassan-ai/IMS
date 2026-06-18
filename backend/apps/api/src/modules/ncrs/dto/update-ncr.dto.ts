import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateNcrDto } from './create-ncr.dto';

export class UpdateNcrDto extends PartialType(
  OmitType(CreateNcrDto, ['findingId', 'auditId'] as const),
) {}
