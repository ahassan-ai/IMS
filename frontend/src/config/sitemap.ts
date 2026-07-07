import type { ComponentType } from 'react';
import {
  LayoutDashboard,
  ClipboardCheck,
  FileCheck,
  CheckSquare,
  Search,
  FileX,
  ShieldCheck,
  BarChart3,
  AlertTriangle,
  Users,
  FileText,
  BookOpen,
  Workflow,
  Layers,
  UserCog,
  Building2,
  MapPin,
  FolderKanban,
  Brain,
  Settings,
  User,
  ScrollText,
  GitCompare,
  TrendingUp,
  Target,
  Kanban,
  FolderSearch,
  Clock,
  ClipboardList,
  Database,
  Gauge,
  Award,
  Truck,
  Smile,
  Wrench,
  CalendarCheck,
  Lightbulb,
  GraduationCap,
  HeartHandshake,
  LineChart,
  ListTree,
  HardDrive,
} from 'lucide-react';

export interface SitemapEntry {
  label: string;
  icon: ComponentType<{ className?: string }>;
  subtitle?: string;
  section?: 'overview' | 'audit' | 'quality' | 'management' | 'risk' | 'documents' | 'administration' | 'analytics';
  parent?: {
    label: string;
    icon: ComponentType<{ className?: string }>;
    path?: string;
  };
}

export const sectionMeta: Record<string, { label: string; icon: ComponentType<{ className?: string }> }> = {
  overview: { label: 'nav.section.overview', icon: Gauge },
  audit: { label: 'nav.section.audit', icon: ClipboardCheck },
  quality: { label: 'nav.section.quality', icon: ShieldCheck },
  management: { label: 'nav.section.management', icon: BarChart3 },
  risk: { label: 'nav.section.risk', icon: AlertTriangle },
  analytics: { label: 'nav.section.analytics', icon: LineChart },
  documents: { label: 'nav.section.documents', icon: FileText },
  administration: { label: 'nav.section.administration', icon: Settings },
};

export const routeMeta: Record<string, SitemapEntry> = {
  '/dashboard':              { label: 'nav.dashboard',          icon: LayoutDashboard,   subtitle: 'app.tagline',             section: 'overview' },

  '/audit-programs':         { label: 'nav.auditPrograms',     icon: ClipboardCheck,    subtitle: 'auditProgram.subtitle',   section: 'audit' },
  '/audit-programs/schedule':{ label: 'auditProgram.scheduleView', icon: ScrollText,    subtitle: 'auditProgram.scheduleSubtitle', section: 'audit',
    parent: { label: 'nav.auditPrograms', icon: ClipboardCheck, path: '/audit-programs' } },
  '/audit-programs/criteria':{ label: 'auditProgram.auditCriteria', icon: FileText,   subtitle: 'auditProgram.criteriaSubtitle', section: 'audit',
    parent: { label: 'nav.auditPrograms', icon: ClipboardCheck, path: '/audit-programs' } },
  '/audit-programs/matrix':  { label: 'auditProgram.matrixView',  icon: GitCompare,     subtitle: 'auditProgram.matrixSubtitle', section: 'audit',
    parent: { label: 'nav.auditPrograms', icon: ClipboardCheck, path: '/audit-programs' } },
  '/audits':                 { label: 'nav.audits',            icon: FileCheck,         subtitle: 'auditManagement.subtitle',section: 'audit' },
  '/checklists':             { label: 'nav.checklists',        icon: CheckSquare,       subtitle: 'checklist.subtitle',      section: 'audit' },

  '/findings':               { label: 'nav.findings',          icon: Search,            subtitle: 'findings.subtitle',       section: 'quality' },
  '/ncrs':                   { label: 'nav.ncrs',              icon: FileX,             subtitle: 'ncr.subtitle',            section: 'quality' },
  '/capa':                   { label: 'nav.capa',              icon: ShieldCheck,       subtitle: 'capa.subtitle',            section: 'quality' },

  '/management-review':      { label: 'nav.managementReview',  icon: BarChart3,         subtitle: 'managementReview.subtitle', section: 'management' },

  '/risks':                  { label: 'nav.risks',             icon: AlertTriangle,     subtitle: 'risk.subtitle',           section: 'risk' },
  '/opportunities':          { label: 'nav.opportunities',     icon: TrendingUp,        subtitle: 'risk.opportunitySubtitle', section: 'risk',
    parent: { label: 'nav.risks', icon: AlertTriangle, path: '/risks' } },
  '/compliance-obligations': { label: 'nav.complianceObligations', icon: Target,        subtitle: 'risk.complianceSubtitle', section: 'risk',
    parent: { label: 'nav.risks', icon: AlertTriangle, path: '/risks' } },
  '/risk-matrix':            { label: 'nav.riskMatrix',        icon: Kanban,            subtitle: 'riskMatrix.subtitle',     section: 'risk',
    parent: { label: 'nav.risks', icon: AlertTriangle, path: '/risks' } },

  '/documents':              { label: 'nav.documents',         icon: FileText,          subtitle: 'document.subtitle',       section: 'documents' },
  '/documents/registers':    { label: 'nav.documentRegisters', icon: FolderSearch,      subtitle: 'document.registersDescription', section: 'documents',
    parent: { label: 'nav.documents', icon: FileText, path: '/documents' } },
  '/knowledge':              { label: 'nav.knowledge',         icon: BookOpen,          subtitle: 'knowledge.subtitle',      section: 'documents' },
  '/workflows':              { label: 'nav.workflowDesigner',  icon: Workflow,          subtitle: 'workflowDesigner.subtitle', section: 'documents',
    parent: { label: 'nav.automation', icon: Settings } },
  '/approval-matrices':      { label: 'nav.approvalMatrix',    icon: Layers,            subtitle: 'approvalMatrix.subtitle', section: 'documents',
    parent: { label: 'nav.automation', icon: Settings } },

  '/auditors':               { label: 'nav.auditors',          icon: Users,             subtitle: 'auditor.subtitle',        section: 'administration',
    parent: { label: 'nav.people', icon: Users } },
  '/users':                  { label: 'nav.users',             icon: Users,             subtitle: 'user.subtitle',           section: 'administration',
    parent: { label: 'nav.people', icon: Users } },
  '/roles':                  { label: 'nav.roles',             icon: UserCog,           subtitle: 'role.subtitle',           section: 'administration',
    parent: { label: 'nav.people', icon: Users } },
  '/organizations':          { label: 'nav.organizations',     icon: Building2,         subtitle: 'organization.subtitle',   section: 'administration',
    parent: { label: 'nav.referenceData', icon: Database } },
  '/departments':            { label: 'nav.departments',       icon: Building2,         subtitle: 'department.subtitle',     section: 'administration',
    parent: { label: 'nav.referenceData', icon: Database } },
  '/sites':                  { label: 'nav.sites',             icon: MapPin,            subtitle: 'site.subtitle',           section: 'administration',
    parent: { label: 'nav.referenceData', icon: Database } },
  '/iso-standards':          { label: 'nav.isoStandards',      icon: FileText,         subtitle: 'isoStandard.subtitle',    section: 'administration',
    parent: { label: 'nav.referenceData', icon: Database } },
  '/certificates':           { label: 'nav.certificates',      icon: Award,            subtitle: 'certificate.subtitle',    section: 'quality' },

  '/suppliers':              { label: 'nav.suppliers',         icon: Truck,            subtitle: 'supplier.subtitle',       section: 'quality' },
  '/customer-satisfaction':  { label: 'nav.customerSatisfaction', icon: Smile,         subtitle: 'customerSatisfaction.subtitle', section: 'quality' },
  '/asset-management':       { label: 'nav.assetManagement',   icon: Wrench,           subtitle: 'assetManagement.subtitle', section: 'quality' },
  '/meetings':               { label: 'nav.meetings',          icon: CalendarCheck,    subtitle: 'meeting.subtitle',         section: 'management' },
  '/meetings/calendar':      { label: 'meeting.calendarView',  icon: CalendarCheck,    subtitle: 'meeting.calendarSubtitle', section: 'management',
    parent: { label: 'nav.meetings', icon: CalendarCheck, path: '/meetings' } },
  '/suggestions':            { label: 'nav.suggestions',       icon: Lightbulb,        subtitle: 'suggestion.subtitle',      section: 'management' },
  '/training':               { label: 'nav.training',          icon: GraduationCap,    subtitle: 'training.subtitle',        section: 'management' },
  '/ohs':                    { label: 'nav.ohs',               icon: HeartHandshake,   subtitle: 'ohs.subtitle',             section: 'management' },

  '/clauses':                { label: 'isoStandard.clauses',   icon: ListTree,          subtitle: 'isoStandard.clausesSubtitle', section: 'administration',
    parent: { label: 'nav.referenceData', icon: Database } },
  '/iso-standards/clauses':  { label: 'isoStandard.clauses',   icon: ListTree,          subtitle: 'isoStandard.clausesSubtitle', section: 'administration',
    parent: { label: 'nav.isoStandards', icon: FileText, path: '/iso-standards' } },
  '/projects':               { label: 'nav.projects',          icon: FolderKanban,      subtitle: 'project.subtitle',        section: 'administration',
    parent: { label: 'nav.referenceData', icon: Database } },

  '/reports':                { label: 'nav.reports',           icon: BarChart3,         subtitle: 'reports.subtitle',        section: 'administration' },
  '/reports/builder':        { label: 'reports.myReports',     icon: ClipboardList,     subtitle: 'reports.myReportsHint',   section: 'administration',
    parent: { label: 'nav.reports', icon: BarChart3, path: '/reports' } },
  '/reports/schedules':      { label: 'reports.scheduledReports', icon: Clock,          subtitle: 'reports.scheduledHint',   section: 'administration',
    parent: { label: 'nav.reports', icon: BarChart3, path: '/reports' } },
  '/reports/preview':        { label: 'reports.previewReport', icon: FileText,          subtitle: undefined,                 section: 'administration',
    parent: { label: 'nav.reports', icon: BarChart3, path: '/reports' } },

  '/governance':             { label: 'nav.governanceDashboard', icon: ShieldCheck,      subtitle: 'governance.subtitle',     section: 'administration' },
  '/predictive-analytics':   { label: 'nav.predictiveAnalytics', icon: LineChart,       subtitle: 'predictive.subtitle',     section: 'analytics' },
  '/ai-assistant':           { label: 'nav.aiAssistant',       icon: Brain,             subtitle: 'ai.subtitle',             section: 'administration' },
  '/admin/backup':           { label: 'nav.backup',           icon: HardDrive,         subtitle: 'adminBackup.subtitle',    section: 'administration' },
  '/settings':               { label: 'nav.settings',          icon: Settings,          subtitle: 'settings.subtitle',       section: 'administration' },
  '/profile':                { label: 'nav.profile',           icon: User,              subtitle: undefined,                 section: 'administration' },
};

export function getRouteMeta(path: string): SitemapEntry | undefined {
  if (routeMeta[path]) return routeMeta[path];
  const parent = '/' + path.split('/').filter(Boolean).slice(0, 1).join('/');
  return routeMeta[parent];
}

const sectionHomeLabels: Partial<Record<string, string>> = {
  overview: 'nav.dashboard',
  documents: 'nav.documents',
};

export function getResolvedMeta(path: string): SitemapEntry | undefined {
  const meta = getRouteMeta(path);
  if (!meta) return undefined;
  if (meta.parent) return meta;
  if (!meta.section) return meta;

  const homeLabel = sectionHomeLabels[meta.section];
  if (homeLabel && meta.label === homeLabel) return meta;

  const sectionInfo = sectionMeta[meta.section];
  if (!sectionInfo) return meta;

  return {
    ...meta,
    parent: { label: sectionInfo.label, icon: sectionInfo.icon },
  };
}
