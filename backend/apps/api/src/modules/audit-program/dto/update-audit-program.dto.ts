import { PartialType } from '@nestjs/swagger';
import { CreateAuditProgramDto } from './create-audit-program.dto';

export class UpdateAuditProgramDto extends PartialType(CreateAuditProgramDto) {}
