import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KnowledgeManagementController } from './knowledge-management.controller';
import { KnowledgeManagementService } from './knowledge-management.service';
import { KnowledgeArticle } from './entities/knowledge-article.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([KnowledgeArticle]),
    AuditTrailModule,
  ],
  controllers: [KnowledgeManagementController],
  providers: [KnowledgeManagementService],
  exports: [KnowledgeManagementService],
})
export class KnowledgeManagementModule {}