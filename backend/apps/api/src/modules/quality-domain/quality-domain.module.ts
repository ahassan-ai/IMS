import { Module } from '@nestjs/common';
import { FindingsModule } from '../findings/findings.module';
import { NcrsModule } from '../ncrs/ncrs.module';
import { CapaModule } from '../capa/capa.module';
import { RootCauseAnalysisModule } from '../root-cause-analysis/root-cause-analysis.module';

@Module({
  imports: [FindingsModule, NcrsModule, CapaModule, RootCauseAnalysisModule],
  exports: [FindingsModule, NcrsModule, CapaModule, RootCauseAnalysisModule],
})
export class QualityDomainModule {}
