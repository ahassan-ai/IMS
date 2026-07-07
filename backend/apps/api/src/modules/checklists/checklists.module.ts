import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChecklistsController } from './checklists.controller';
import { ChecklistsService } from './checklists.service';
import { ChecklistTemplate } from './entities/checklist-template.entity';
import { ChecklistSection } from './entities/checklist-section.entity';
import { ChecklistQuestion } from './entities/checklist-question.entity';
import { ChecklistResponse } from './entities/checklist-response.entity';
import { ChecklistEvidence } from './entities/checklist-evidence.entity';
import { IsoStandard } from '../iso-standards/entities/iso-standard.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { User } from '../users/entities/user.entity';
import { Audit } from '../audits/entities/audit.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ChecklistTemplate, ChecklistSection, ChecklistQuestion,
      ChecklistResponse, ChecklistEvidence, IsoStandard, IsoClause, User, Audit,
    ]),
    AuditTrailModule,
  ],
  controllers: [ChecklistsController],
  providers: [ChecklistsService],
  exports: [ChecklistsService],
})
export class ChecklistsModule {}
