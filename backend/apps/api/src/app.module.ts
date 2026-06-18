import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { APP_GUARD } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { SitesModule } from './modules/sites/sites.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { AuditProgramModule } from './modules/audit-program/audit-program.module';
import { AuditsModule } from './modules/audits/audits.module';
import { ChecklistsModule } from './modules/checklists/checklists.module';
import { FindingsModule } from './modules/findings/findings.module';
import { NcrsModule } from './modules/ncrs/ncrs.module';
import { CapaModule } from './modules/capa/capa.module';
import { AuditorsModule } from './modules/auditors/auditors.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { RisksModule } from './modules/risks/risks.module';
import { ManagementReviewModule } from './modules/management-review/management-review.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { AiModule } from './modules/ai/ai.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ActivityLogModule } from './modules/activity-log/activity-log.module';
import { AttachmentsModule } from './modules/attachments/attachments.module';
import { ApprovalsModule } from './modules/approvals/approvals.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { IsoStandardsModule } from './modules/iso-standards/iso-standards.module';
import { DigitalSignaturesModule } from './modules/digital-signatures/digital-signatures.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { MailModule } from './modules/mail/mail.module';
import { RootCauseAnalysisModule } from './modules/root-cause-analysis/root-cause-analysis.module';
import { SystemSettingsModule } from './modules/system-settings/system-settings.module';
import { WorkflowDesignerModule } from './modules/workflow-designer/workflow-designer.module';
import { ApprovalMatrixModule } from './modules/approval-matrix/approval-matrix.module';
import { KnowledgeManagementModule } from './modules/knowledge-management/knowledge-management.module';
import { SearchModule } from './modules/search/search.module';
import { AdvancedReportingModule } from './modules/advanced-reporting/advanced-reporting.module';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { QueueModule } from './modules/queue/queue.module';
import { SecretsModule } from './modules/secrets/secrets.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { StorageModule } from '@storage/index';
import { HealthModule } from './modules/health/health.module';
import { envValidationSchema } from './config/env-validation.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: true, allowUnknown: true },
    }),
    SecretsModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USERNAME', 'postgres'),
        password: config.get('DB_PASSWORD') || '',
        database: config.get('DB_DATABASE', 'ims_db'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        synchronize: config.get('DB_SYNCHRONIZE', 'false') === 'true',
        logging: config.get('DB_LOGGING', 'false') === 'true',
      }),
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get('REDIS_URL');
        return {
          throttlers: [{ ttl: 60000, limit: 100 }],
          storage: redisUrl
            ? new ThrottlerStorageRedisService(redisUrl)
            : undefined,
        };
      },
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', '..', 'frontend', 'dist'),
      exclude: ['/api/(.*)'],
    }),
    QueueModule,
    MetricsModule,
    StorageModule,
    HealthModule,
    AuthModule,
    UsersModule,
    RolesModule,
    DepartmentsModule,
    SitesModule,
    ProjectsModule,
    AuditProgramModule,
    AuditsModule,
    ChecklistsModule,
    FindingsModule,
    NcrsModule,
    CapaModule,
    AuditorsModule,
    DocumentsModule,
    RisksModule,
    ManagementReviewModule,
    ReportingModule,
    AiModule,
    NotificationsModule,
    ActivityLogModule,
    AttachmentsModule,
    ApprovalsModule,
    DashboardModule,
    IsoStandardsModule,
    DigitalSignaturesModule,
    IntegrationsModule,
    MailModule,
    RootCauseAnalysisModule,
    SystemSettingsModule,
    WorkflowDesignerModule,
    ApprovalMatrixModule,
    KnowledgeManagementModule,
    SearchModule,
    AdvancedReportingModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
