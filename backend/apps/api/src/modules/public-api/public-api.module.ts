import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PublicApiController } from './public-api.controller';
import { PublicApiService } from './public-api.service';
import { ApiKey } from './entities/api-key.entity';
import { ApiKeyGuard } from './guards/api-key.guard';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [TypeOrmModule.forFeature([ApiKey]), AuditTrailModule],
  controllers: [PublicApiController],
  providers: [PublicApiService, ApiKeyGuard],
  exports: [PublicApiService, ApiKeyGuard],
})
export class PublicApiModule {}
