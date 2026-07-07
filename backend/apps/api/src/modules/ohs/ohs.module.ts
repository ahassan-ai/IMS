import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OhsHazard } from './entities/ohs-hazard.entity';
import { OhsIncident } from './entities/ohs-incident.entity';
import { OhsIncidentInvestigation } from './entities/ohs-incident-investigation.entity';
import { OhsController } from './ohs.controller';
import { OhsService } from './ohs.service';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [TypeOrmModule.forFeature([OhsHazard, OhsIncident, OhsIncidentInvestigation]), AuditTrailModule],
  controllers: [OhsController],
  providers: [OhsService],
  exports: [OhsService],
})
export class OhsModule {}
