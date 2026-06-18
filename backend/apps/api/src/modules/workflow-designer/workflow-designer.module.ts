import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowDesignerController } from './workflow-designer.controller';
import { WorkflowDesignerService } from './workflow-designer.service';
import { WorkflowDefinition } from './entities/workflow-definition.entity';
import { WorkflowStage } from './entities/workflow-stage.entity';
import { WorkflowTransition } from './entities/workflow-transition.entity';
import { WorkflowInstance } from './entities/workflow-instance.entity';
import { WorkflowHistory } from './entities/workflow-history.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WorkflowDefinition, WorkflowStage, WorkflowTransition, WorkflowInstance, WorkflowHistory])],
  controllers: [WorkflowDesignerController],
  providers: [WorkflowDesignerService],
  exports: [WorkflowDesignerService],
})
export class WorkflowDesignerModule {}
