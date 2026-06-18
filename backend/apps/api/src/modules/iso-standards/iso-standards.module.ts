import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IsoStandardsController } from './iso-standards.controller';
import { IsoStandardsService } from './iso-standards.service';
import { IsoStandard } from './entities/iso-standard.entity';
import { IsoClause } from './entities/iso-clause.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([IsoStandard, IsoClause]),
  ],
  controllers: [IsoStandardsController],
  providers: [IsoStandardsService],
})
export class IsoStandardsModule {}
