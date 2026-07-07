import { Module } from '@nestjs/common';
import { WorkflowDesignerModule } from '../workflow-designer/workflow-designer.module';
import { ApprovalMatrixModule } from '../approval-matrix/approval-matrix.module';

@Module({
  imports: [WorkflowDesignerModule, ApprovalMatrixModule],
  exports: [WorkflowDesignerModule, ApprovalMatrixModule],
})
export class WorkflowDomainModule {}
