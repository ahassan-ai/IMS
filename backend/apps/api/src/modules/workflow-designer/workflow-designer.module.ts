import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowDesignerController } from './workflow-designer.controller';
import { WorkflowDesignerService } from './workflow-designer.service';
import { WorkflowInstanceService } from './workflow-instance.service';
import { WorkflowDefinition } from './entities/workflow-definition.entity';
import { WorkflowStage } from './entities/workflow-stage.entity';
import { WorkflowTransition } from './entities/workflow-transition.entity';
import { WorkflowInstance } from './entities/workflow-instance.entity';
import { WorkflowHistory } from './entities/workflow-history.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [TypeOrmModule.forFeature([WorkflowDefinition, WorkflowStage, WorkflowTransition, WorkflowInstance, WorkflowHistory]), AuditTrailModule],
  controllers: [WorkflowDesignerController],
  providers: [WorkflowDesignerService, WorkflowInstanceService],
  exports: [WorkflowDesignerService],
})
export class WorkflowDesignerModule {}
