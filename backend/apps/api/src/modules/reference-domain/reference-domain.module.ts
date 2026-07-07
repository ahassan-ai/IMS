import { Module } from '@nestjs/common';
import { DepartmentsModule } from '../departments/departments.module';
import { SitesModule } from '../sites/sites.module';
import { ProjectsModule } from '../projects/projects.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { IsoStandardsModule } from '../iso-standards/iso-standards.module';
import { ClausesModule } from '../clauses/clauses.module';
import { CertificatesModule } from '../certificates/certificates.module';
import { SystemSettingsModule } from '../system-settings/system-settings.module';
import { SearchModule } from '../search/search.module';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';
import { KnowledgeManagementModule } from '../knowledge-management/knowledge-management.module';

@Module({
  imports: [
    DepartmentsModule,
    SitesModule,
    ProjectsModule,
    OrganizationsModule,
    IsoStandardsModule,
    ClausesModule,
    CertificatesModule,
    SystemSettingsModule,
    SearchModule,
    AuditTrailModule,
    KnowledgeManagementModule,
  ],
  exports: [
    DepartmentsModule,
    SitesModule,
    ProjectsModule,
    OrganizationsModule,
    IsoStandardsModule,
    ClausesModule,
    CertificatesModule,
    SystemSettingsModule,
    SearchModule,
    AuditTrailModule,
    KnowledgeManagementModule,
  ],
})
export class ReferenceDomainModule {}
