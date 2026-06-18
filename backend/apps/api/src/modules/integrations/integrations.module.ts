import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { ErpConfiguration } from './entities/erp-configuration.entity';
import { IntegrationLog } from './entities/integration-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ErpConfiguration, IntegrationLog]),
    ConfigModule,
  ],
  controllers: [IntegrationsController],
  providers: [IntegrationsService],
  exports: [IntegrationsService],
})
export class IntegrationsModule {}
