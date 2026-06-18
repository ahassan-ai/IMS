import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CapaController } from './capa.controller';
import { CapaService } from './capa.service';
import { CapaRecord } from './entities/capa-record.entity';
import { CapaAction } from './entities/capa-action.entity';
import { CapaEffectivenessEvaluation } from './entities/capa-effectiveness.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([CapaRecord, CapaAction, CapaEffectivenessEvaluation, Ncr, User]),
  ],
  controllers: [CapaController],
  providers: [CapaService],
  exports: [CapaService],
})
export class CapaModule {}
