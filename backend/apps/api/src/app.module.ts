import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { APP_GUARD } from '@nestjs/core';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { CsrfModule } from './common/csrf/csrf.module';
import { CsrfGuard } from './common/csrf/csrf.guard';
import { StorageModule } from '@storage/index';
import { PaginationModule } from './common/utils/pagination.module';
import { envValidationSchema } from './config/env-validation.schema';

// ─── Domain Modules (مجموعات الوحدات) ───
import { InfrastructureDomainModule } from './modules/infrastructure-domain/infrastructure-domain.module';
import { AuthDomainModule } from './modules/auth-domain/auth-domain.module';
import { AuditDomainModule } from './modules/audit-domain/audit-domain.module';
import { QualityDomainModule } from './modules/quality-domain/quality-domain.module';
import { DocumentDomainModule } from './modules/document-domain/document-domain.module';
import { RiskDomainModule } from './modules/risks/risks.module';
import { ManagementDomainModule } from './modules/management-domain/management-domain.module';
import { AiDomainModule } from './modules/ai-domain/ai-domain.module';
import { IntegrationDomainModule } from './modules/integration-domain/integration-domain.module';
import { NotificationDomainModule } from './modules/notification-domain/notification-domain.module';
import { BusinessDomainModule } from './modules/business-domain/business-domain.module';
import { WorkflowDomainModule } from './modules/workflow-domain/workflow-domain.module';
import { ReferenceDomainModule } from './modules/reference-domain/reference-domain.module';

@Module({
  imports: [
    // ─── البنية التحتية العامة ───
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: true, allowUnknown: true },
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USERNAME', 'postgres'),
        password: config.get('DB_PASSWORD') ?? (() => { throw new Error('DB_PASSWORD is required'); })(),
        database: config.get('DB_DATABASE', 'ims_db'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        synchronize: config.get('NODE_ENV') === 'production' ? false : config.get('DB_SYNCHRONIZE', 'false') === 'true',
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

    // ─── Domain Modules ───
    InfrastructureDomainModule,
    AuthDomainModule,
    AuditDomainModule,
    QualityDomainModule,
    DocumentDomainModule,
    RiskDomainModule,
    ManagementDomainModule,
    AiDomainModule,
    IntegrationDomainModule,
    NotificationDomainModule,
    BusinessDomainModule,
    WorkflowDomainModule,
    ReferenceDomainModule,
    CsrfModule,
    StorageModule,
    PaginationModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: CsrfGuard },
  ],
})
export class AppModule {}
