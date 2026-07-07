import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApprovalMatrixController } from './approval-matrix.controller';
import { ApprovalMatrixService } from './approval-matrix.service';
import { ApprovalMatrix } from './entities/approval-matrix.entity';
import { ApprovalMatrixLevel } from './entities/approval-matrix-level.entity';
import { ApprovalMatrixApprover } from './entities/approval-matrix-approver.entity';
import { ApprovalMatrixRule } from './entities/approval-matrix-rule.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [TypeOrmModule.forFeature([ApprovalMatrix, ApprovalMatrixLevel, ApprovalMatrixApprover, ApprovalMatrixRule]), AuditTrailModule],
  controllers: [ApprovalMatrixController],
  providers: [ApprovalMatrixService],
  exports: [ApprovalMatrixService],
})
export class ApprovalMatrixModule {}
