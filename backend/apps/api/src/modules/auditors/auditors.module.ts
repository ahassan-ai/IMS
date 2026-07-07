import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditorsController } from './auditors.controller';
import { AuditorsService } from './auditors.service';
import { Auditor } from './entities/auditor.entity';
import { AuditorCertification } from './entities/auditor-certification.entity';
import { AuditorTrainingRecord } from './entities/auditor-training.entity';
import { AuditorCompetenceRecord } from './entities/auditor-competence.entity';
import { DepartmentsModule } from '../departments/departments.module';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Auditor,
      AuditorCertification,
      AuditorTrainingRecord,
      AuditorCompetenceRecord,
    ]),
    DepartmentsModule,
    AuditTrailModule,
    NotificationsModule,
    UsersModule,
  ],
  controllers: [AuditorsController],
  providers: [AuditorsService],
  exports: [AuditorsService],
})
export class AuditorsModule {}
