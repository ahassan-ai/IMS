import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClausesController } from './clauses.controller';
import { ClausesService } from './clauses.service';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { IsoStandard } from '../iso-standards/entities/iso-standard.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([IsoClause, IsoStandard]),
    AuditTrailModule,
  ],
  controllers: [ClausesController],
  providers: [ClausesService],
  exports: [ClausesService],
})
export class ClausesModule {}
