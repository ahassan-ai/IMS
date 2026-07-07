import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardLayoutController } from './dashboard-layout.controller';
import { DashboardLayoutService } from './dashboard-layout.service';
import { DashboardLayout } from './entities/dashboard-layout.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [TypeOrmModule.forFeature([DashboardLayout]), AuditTrailModule],
  controllers: [DashboardLayoutController],
  providers: [DashboardLayoutService],
  exports: [DashboardLayoutService],
})
export class DashboardLayoutModule {}
