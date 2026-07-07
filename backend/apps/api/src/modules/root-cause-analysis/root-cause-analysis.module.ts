import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RootCauseAnalysis } from './entities/root-cause-analysis.entity';
import { RootCauseAnalysisController } from './root-cause-analysis.controller';
import { RootCauseAnalysisService } from './root-cause-analysis.service';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [TypeOrmModule.forFeature([RootCauseAnalysis]), AuditTrailModule],
  controllers: [RootCauseAnalysisController],
  providers: [RootCauseAnalysisService],
  exports: [RootCauseAnalysisService],
})
export class RootCauseAnalysisModule {}
