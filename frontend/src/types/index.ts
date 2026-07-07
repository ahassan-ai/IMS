export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  jobTitle?: string;
  departmentId?: string;
  department?: Department;
  siteId?: string;
  site?: Site;
  phone?: string;
  avatarUrl?: string;
  lastLogin?: string;
  emailNotifications?: boolean;
  smsNotifications?: boolean;
  whatsappNotifications?: boolean;
  auditReminders?: boolean;
  ncrAlerts?: boolean;
  capaUpdates?: boolean;
  documentApprovals?: boolean;
  roles: Role[];
  permissions: Permission[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  slug: string;
  description: string;
  isSystem: boolean;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  slug: string;
  module: string;
  action: 'read' | 'write' | 'delete';
}

export interface Department {
  id: string;
  name: string;
  code: string;
  parentId?: string;
  managerId?: string;
  manager?: User;
  siteId?: string;
  site?: Site;
  isActive: boolean;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  nameAr?: string;
  description?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  taxNumber?: string;
  commercialRegisterNumber?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Site {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  country: string;
  managerId?: string;
  isActive: boolean;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  siteId?: string;
  departmentId: string;
  department?: Department;
  startDate: string;
  endDate?: string;
  status?: string;
  isActive: boolean;
}

export interface AuditCriteriaType {
  id: string;
  programDepartmentId: string;
  criteriaType: 'iso_standard' | 'procedure' | 'instruction' | 'legal' | 'document' | 'clause';
  criteriaId?: string;
  criteriaName?: string;
  isRequired: boolean;
}

export interface AuditProgram {
  id: string;
  year: number;
  name: string;
  description?: string;
  objectives?: string;
  scope?: string;
  status: 'draft' | 'reviewed' | 'active' | 'completed';
  riskBased: boolean;
  reviewComments?: string;
  approvalDate?: string;
  createdBy?: User;
  createdById?: string;
  approvedBy?: User;
  approvedById?: string;
  programDepartments?: AuditProgramDepartment[];
  schedules?: AuditProgramSchedule[];
  createdAt: string;
  updatedAt: string;
}

export interface AuditProgramDepartment {
  id: string;
  programId: string;
  program?: AuditProgram;
  departmentId: string;
  department?: Department;
  criteriaType?: 'clause' | 'document';
  riskRanking: number;
  riskScore: number;
  processImportance: 'high' | 'medium' | 'low';
  previousAuditResult: 'conforming' | 'minor' | 'major' | 'none';
  lastFindingCount: number;
  lastNcrCount: number;
  changesDescription?: string;
  auditFrequency: number;
  lastAuditDate?: string;
  nextAuditDate?: string;
  criteriaTypes?: AuditCriteriaType[];
}

export interface AuditProgramSchedule {
  id: string;
  programId: string;
  program?: AuditProgram;
  month: number;
  departmentId: string;
  department?: Department;
  criteriaType: 'clause' | 'document';
  criteriaId: string;
  status: 'planned' | 'generated' | 'completed' | 'cancelled';
}

export interface Audit {
  id: string;
  auditNumber: string;
  reference?: string;
  programId?: string;
  program?: AuditProgram;
  title: string;
  auditType: string;
  type?: 'internal' | 'external' | 'supplier' | 'certification' | 'surveillance';
  status: 'planned' | 'in_progress' | 'completed' | 'overdue' | 'cancelled' | 'draft' | 'approved' | 'on_hold';
  standard: string;
  clauses: string[];
  scope: string;
  objectives: string;
  criteria: string;
  startDate: string;
  endDate: string;
  duration: number;
  location: string;
  departmentId: string;
  department?: Department;
  projectId?: string;
  project?: Project;
  siteId?: string;
  site?: Site;
  leadAuditorId: string;
  leadAuditor?: User;
  auditorTeamIds: string[];
  auditorTeam?: User[];
  auditors?: User[];
  auditeeIds: string[];
  auditees?: User[];
  checklistTemplateId?: string;
  checklistTemplate?: ChecklistTemplate;
  findings?: Finding[];
  ncrs?: Ncr[];
  agendas?: AuditAgendaItem[];
  risks?: AuditRisk[];
  documents?: Document[];
  followUps?: AuditFollowUp[];
  activityLogs?: AuditActivityLog[];
  attachments?: Attachment[];
  conclusion?: string;
  report?: string;
  openingMeeting?: Record<string, unknown> | null;
  closingMeeting?: Record<string, unknown> | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditAgendaItem {
  id: string;
  auditId: string;
  type: string;
  title: string;
  description?: string;
  startTime?: string;
  durationMinutes?: number;
  responsible?: string;
  area?: string;
  sortOrder: number;
  createdAt?: string;
}

export interface AuditRisk {
  id: string;
  auditId: string;
  description?: string;
  riskDescription?: string;
  likelihood?: string;
  impact?: string;
  mitigation?: string;
  status: string;
  createdAt: string;
}

export interface AuditFollowUp {
  id: string;
  auditId: string;
  ownerId?: string;
  dueDate?: string;
  notes?: string;
  status: string;
  verificationDate?: string;
  verificationResult?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditActivityLog {
  id: string;
  auditId: string;
  action: string;
  description?: string;
  userId?: string;
  userDisplayName?: string;
  icon?: string;
  iconBg?: string;
  createdAt: string;
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  description: string;
  standardId: string;
  standard?: { id: string; name: string; code: string; version: string };
  sections: ChecklistSection[];
  isActive: boolean;
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistSection {
  id: string;
  templateId: string;
  title: string;
  description?: string;
  sortOrder: number;
  questions: ChecklistQuestion[];
}

export interface ChecklistQuestion {
  id: string;
  sectionId: string;
  section?: ChecklistSection;
  questionText: string;
  guidanceText?: string;
  questionType: 'yes_no' | 'text' | 'numeric' | 'multiple_choice' | 'date';
  responseType?: string;
  options?: string[];
  evidenceRequired: boolean;
  evidenceTypes: ('photo' | 'video' | 'voice' | 'document')[];
  sortOrder: number;
  isRequired: boolean;
}

export interface ChecklistResponse {
  id: string;
  questionId: string;
  question?: ChecklistQuestion;
  auditId: string;
  audit?: Audit;
  response: string;
  compliance?: 'conformity' | 'non_conformity' | 'not_applicable' | 'observation';
  auditorId?: string;
  auditor?: User;
  auditeeId?: string;
  auditee?: User;
  evidence?: Attachment[];
  notes?: string;
  respondedById?: string;
  respondedBy?: User;
  responseDate?: string;
  respondedAt?: string;
}

export interface IsoStandardRef {
  id: string;
  name: string;
  code?: string;
  version?: string;
}

export interface IsoClause {
  id: string;
  standardId: string;
  standard?: IsoStandardRef;
  clauseNumber: string;
  title: string;
  description?: string;
  parentId?: string;
}

export interface Finding {
  id: string;
  findingNumber: string;
  description: string;
  severity: 'observation' | 'minor' | 'major' | 'critical';
  status: 'open' | 'under_review' | 'accepted' | 'rejected' | 'closed';
  auditId: string;
  audit?: Audit;
  clauseId: string;
  clause?: IsoClause;
  departmentId?: string;
  department?: Department;
  responsibleUserId: string;
  responsibleUser?: User;
  dueDate?: string;
  closedDate?: string;
  evidence?: string;
  documentId?: string;
  document?: Document;
  electronicSignatureRequired?: boolean;
  createdById: string;
  createdBy?: User;
  closedAt?: string;
  closedById?: string;
  ncr?: Ncr;
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
}

export interface Ncr {
  id: string;
  reference: string;
  title: string;
  description: string;
  category: string;
  severity: 'observation' | 'minor' | 'major' | 'critical';
  source: 'audit' | 'complaint' | 'incident' | 'other';
  standard?: string;
  clause?: string;
  departmentId?: string;
  department?: Department;
  process?: string;
  identifiedById: string;
  identifiedBy?: User;
  identifiedDate: string;
  dueDate: string;
  status: 'issued' | 'acknowledged' | 'under_investigation' | 'action_planned' | 'implemented' | 'verified' | 'closed' | 'rejected';
  rootCauseMethod?: '5why' | 'fishbone' | 'fmea' | 'fault_tree' | 'pareto' | 'other';
  rootCauseDescription?: string;
  immediateAction?: string;
  correctiveActionPlan?: string;
  investigation?: NcrInvestigation;
  verification?: NcrVerification;
  linkedFindings?: Finding[];
  linkedCapa?: CapaRecord[];
  attachments: Attachment[];
  auditId?: string;
  audit?: Audit;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface NcrInvestigation {
  id: string;
  ncrId: string;
  findings: string;
  investigatedById: string;
  investigatedBy?: User;
  investigationDate: string;
  attachments: Attachment[];
}

export interface NcrVerification {
  id: string;
  ncrId: string;
  method: string;
  result: string;
  verifiedById: string;
  verifiedBy?: User;
  verifiedDate: string;
  effectiveDate?: string;
  attachments: Attachment[];
}

export interface CapaRecord {
  id: string;
  reference: string;
  title: string;
  type: 'corrective' | 'preventive';
  description: string;
  sourceNcrId?: string;
  sourceNcr?: Ncr;
  sourceFindingId?: string;
  sourceFinding?: Finding;
  sourceAuditId?: string;
  sourceAudit?: Audit;
  rootCause?: string;
  status: 'draft' | 'submitted' | 'approved' | 'in_progress' | 'implemented' | 'under_effectiveness' | 'effective' | 'not_effective' | 'closed';
  actions: CapaAction[];
  effectivenessEvaluation?: EffectivenessEvaluation;
  attachments: Attachment[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CapaAction {
  id: string;
  capaId: string;
  description: string;
  responsiblePersonId: string;
  responsiblePerson?: User;
  targetDate: string;
  completionDate?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  notes?: string;
  attachments: Attachment[];
}

export interface EffectivenessEvaluation {
  id: string;
  capaId: string;
  rating: 'highly_effective' | 'effective' | 'partially_effective' | 'not_effective' | 'not_assessed';
  criteria: string;
  result: string;
  evidence?: string;
  evaluatedById: string;
  evaluatedBy?: User;
  evaluationDate: string;
  notes?: string;
}

export interface Auditor {
  id: string;
  userId?: string;
  user?: User;
  fullName: string;
  employeeId: string;
  email: string;
  phone?: string;
  departmentId?: string;
  department?: Department;
  position?: string;
  qualificationLevel?: string;
  yearsExperience?: number;
  type: 'lead' | 'internal' | 'external';
  certifications: AuditorCertification[];
  trainingRecords: TrainingRecord[];
  competenceRecords: CompetenceRecord[];
  lastAuditDate?: string;
  auditCount: number;
  isActive: boolean;
  status: 'active' | 'inactive' | 'on_leave';
  createdAt: string;
  updatedAt: string;
}

export interface AuditorCertification {
  id: string;
  auditorId: string;
  certificationName: string;
  issuingBody: string;
  issueDate: string;
  expiryDate?: string;
}

export interface TrainingRecord {
  id: string;
  auditorId: string;
  trainingName: string;
  provider: string;
  date: string;
  expiryDate?: string;
  certificateUrl?: string;
}

export interface CompetenceRecord {
  id: string;
  auditorId: string;
  competenceArea: string;
  proficiencyLevel: 'basic' | 'intermediate' | 'advanced' | 'expert';
  lastAssessedDate: string;
  assessorId?: string;
  assessor?: User;
}

export interface Document {
  id: string;
  title: string;
  code: string;
  type: 'procedure' | 'work_instruction' | 'policy' | 'form' | 'record' | 'manual' | 'standard';
  ownerId: string;
  owner?: User;
  departmentId?: string;
  department?: Department;
  standard?: string;
  keywords: string[];
  currentVersion: number;
  status: 'draft' | 'under_review' | 'approved' | 'published' | 'obsolete';
  reviewDate?: string;
  approvedById?: string;
  approvedBy?: User;
  effectiveDate?: string;
  issueDate?: string;
  pageCount?: number;
  lastModifiedDate?: string;
  format?: string;
  media?: string;
  language?: string;
  retentionPeriod?: string;
  versions: DocumentVersion[];
  approvals?: Approval[];
  linkedAudits: string[];
  linkedFindings: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  filePath: string;
  changeSummary: string;
  createdById: string;
  createdBy?: User;
  createdAt: string;
  approvedById?: string;
  approvedAt?: string;
}

export interface Risk {
  id: string;
  title: string;
  description: string;
  category: 'strategic' | 'operational' | 'financial' | 'compliance' | 'reputational' | 'hse' | 'quality';
  likelihood: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  riskScore: number;
  inherentLikelihood: number;
  inherentImpact: number;
  inherentScore: number;
  residualLikelihood?: number;
  residualImpact?: number;
  residualScore?: number;
  riskLevel: 'very_low' | 'low' | 'medium' | 'high' | 'very_high' | 'critical';
  controlMeasures: ControlMeasure[];
  riskOwnerId: string;
  riskOwner?: User;
  departmentId?: string;
  department?: Department;
  status: 'identified' | 'assessed' | 'mitigated' | 'monitored' | 'closed';
  identifiedDate: string;
  targetDate?: string;
  mitigationPlan?: string;
  linkedFindings: string[];
  linkedAudits: string[];
  escalations: RiskEscalation[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ControlMeasure {
  id: string;
  riskId: string;
  description: string;
  ownerId: string;
  owner?: User;
  effectiveness: 'high' | 'medium' | 'low' | 'not_assessed';
}

export interface RiskEscalation {
  id: string;
  riskId: string;
  level: 'department' | 'division' | 'executive' | 'board';
  reason: string;
  escalatedToId: string;
  escalatedTo?: User;
  escalatedAt: string;
  resolvedAt?: string;
  status: 'open' | 'resolved';
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  category: string;
  departmentId?: string;
  department?: Department;
  status: 'identified' | 'evaluated' | 'implemented' | 'monitored' | 'closed';
  identifiedById: string;
  identifiedBy?: User;
  identifiedDate: string;
  targetDate?: string;
  expectedBenefits: string;
  actions: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceObligation {
  id: string;
  title: string;
  obligationNumber?: string;
  reference?: string;
  type?: 'legal' | 'regulatory' | 'contractual' | 'other';
  description: string;
  regulatoryBody?: string;
  departmentId?: string;
  department?: Department;
  clauseId?: string;
  clause?: { id: string; clauseNumber: string; title: string; standardId?: string };
  complianceStatus?: string;
  evidenceUrl?: string;
  ownerId?: string;
  owner?: { id: string; firstName: string; lastName: string };
  dueDate?: string;
  status: string;
  assessmentDate?: string;
  nextAssessmentDate?: string;
  evidence?: Attachment[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ManagementReview {
  id: string;
  title: string;
  reviewDate: string;
  period: 'quarterly' | 'semi_annual' | 'annual';
  chairpersonId: string;
  chairperson?: User;
  attendees: string[];
  inputs: ReviewInput[];
  outputs: ReviewOutput[];
  minutes?: string;
  conclusions?: string;
  recommendations?: string;
  status: 'draft' | 'in_progress' | 'completed';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewInput {
  id: string;
  reviewId: string;
  title: string;
  description: string;
  category: 'audit_results' | 'customer_feedback' | 'process_performance' | 'non_conformities' | 'corrective_actions' | 'previous_review' | 'changes' | 'opportunities';
  data?: Record<string, unknown>;
  source?: string;
}

export interface ReviewOutput {
  id: string;
  reviewId: string;
  title: string;
  description: string;
  category: 'decision' | 'action' | 'resource';
  responsiblePersonId?: string;
  responsiblePerson?: User;
  targetDate?: string;
  status: 'open' | 'in_progress' | 'completed';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  resourceType: string;
  resourceId: string;
  isRead: boolean;
  createdAt: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  type: 'photo' | 'video' | 'voice' | 'document';
  uploadedById: string;
  uploadedBy?: User;
  uploadedAt: string;
}

export interface Approval {
  id: string;
  approvalType: string;
  sourceType: string;
  sourceId: string;
  requestedById: string;
  requestedBy?: User;
  approvedById?: string;
  approvedBy?: User;
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  signatureId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  user?: User;
  action: string;
  resourceType: string;
  resourceId: string;
  details?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  success?: boolean;
  data: T[];
  message?: string;
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
    mode?: string;
    timestamp?: string;
    requestId?: string;
  };
}

export interface KpiData {
  totalAudits: number;
  completedAudits: number;
  openFindings: number;
  openNcrs: number;
  overdueItems: number;
  capaEffectiveness: number;
  complianceRate: number;
  auditCompletionRate: number;
  totalFindings: number;
  openCapa: number;
  overdueRate: number;
  majorNcrs: number;
  minorNcrs: number;
  observations: number;
  ofis: number;
  overdueAudits: number;
  overdueCapas: number;
  auditEffectiveness: number;
  closureRate: number;
  trends?: {
    totalAudits?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    completedAudits?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    openFindings?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    majorNcrs?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    minorNcrs?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    observations?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    ofis?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    overdueAudits?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    overdueCapas?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    auditCompletionRate?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    closureRate?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    capaEffectiveness?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
    auditEffectiveness?: { current: number; previous: number; change: number; direction: 'up' | 'down'; label: string };
  };
}

export interface AuditProgress {
  month: number;
  total: number;
  planned: number;
  completed: number;
}

export interface FindingsSummary {
  severity: string;
  count: number;
}

export interface DepartmentPerformance {
  department: string;
  complianceRate: number;
  auditCount: number;
  findingCount: number;
}

export interface TrendData {
  month: string;
  audits: number;
  findings: number;
  ncrs: number;
}

export interface ClauseHeatmapData {
  clause: string;
  departments: { department: string; compliance: number }[];
}

export interface DashboardCalendarEvent {
  id: string;
  title: string;
  auditNumber?: string;
  type?: string;
  start: string;
  end: string;
  status: string;
  department?: string | null;
  departmentId?: string;
  leadAuditor?: string | null;
  leadAuditorId?: string;
  site?: string | null;
  isOverdue?: boolean;
}

export interface DashboardRiskHeatmap {
  heatmap: { category: string; [key: string]: unknown }[];
  overview: {
    total: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
    openCount: number;
    mitigatedCount: number;
    closedCount: number;
  };
  categories: string[];
  levels: string[];
}

export interface DashboardExecutiveSummary {
  auditStats: { total: number; completed: number; planned: number; overdue: number };
  findingStats: { total: number; closed: number; majorCritical: number };
  capaStats: { total: number; effective: number; overdue: number };
  riskStats: { total: number; highRisk: number; closed: number };
  topRisks: { title: string; level: string; category: string; status: string }[];
  monthlyTrend: { month: number; count: number }[];
  yearProgress: number;
  year: number;
}

export interface KnowledgeArticle {
  id: string;
  articleNumber: string;
  title: string;
  type: 'lesson_learned' | 'best_practice' | 'knowledge_base';
  content: string;
  category?: string;
  sourceType?: string;
  sourceId?: string;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  authorId?: string;
  author?: User;
  departmentId?: string;
  department?: Department;
  standard?: string;
  clause?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SearchResult {
  id: string;
  type: 'audit' | 'finding' | 'ncr' | 'capa' | 'document' | 'risk' | 'opportunity' | 'compliance' | 'knowledge';
  title: string;
  description: string;
  url: string;
  score: number;
  createdAt?: string;
  updatedAt?: string;
  metadata?: Record<string, unknown>;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  page: number;
  limit: number;
  query: string;
  groupedResults: Record<string, SearchResult[]>;
}

export interface ReportDefinition {
  id: string;
  name: string;
  description?: string;
  entityType: string;
  fields: { key: string; label: string; sortable?: boolean; width?: number }[];
  filters?: { field: string; operator: string; value: string }[];
  groupBy?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  chartConfig?: { type?: string; xField?: string; yField?: string; title?: string };
  createdById?: string;
  createdBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface ReportSchedule {
  id: string;
  reportDefId: string;
  reportDef?: ReportDefinition;
  cron: string;
  recipients: string[];
  format: string;
  enabled: boolean;
  lastRunAt?: string;
  nextRunAt?: string;
  createdById?: string;
  createdBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface ReportExecution {
  id: string;
  reportDefId?: string;
  reportDef?: ReportDefinition;
  scheduleId?: string;
  status: string;
  format: string;
  filePath?: string;
  fileSize?: number;
  error?: string;
  startedAt?: string;
  completedAt?: string;
  requestedById?: string;
  createdAt: string;
}

export interface ReportConfig {
  type: string;
  dateRange: { from: string; to: string };
  format: 'pdf' | 'excel' | 'pptx' | 'docx' | 'csv';
  departments?: string[];
  standards?: string[];
}

export interface DataExportConfig {
  entityType: string;
  format: 'csv' | 'excel';
  filters?: Record<string, unknown>;
}

export interface AiRequest {
  prompt: string;
  action: string;
  context?: Record<string, unknown>;
}

export interface AiResponse {
  result: string;
  structuredData?: Record<string, unknown>;
  suggestions?: string[];
}

export interface RecentActivityItem {
  id: string;
  type: 'audit' | 'finding' | 'ncr' | 'capa';
  reference: string;
  title: string;
  status: string;
  createdAt: string;
}

// Workflow Designer
export interface WorkflowDefinition {
  id: string;
  name: string;
  description?: string;
  entityType: string;
  version: number;
  status: 'draft' | 'active' | 'archived';
  config?: Record<string, unknown>;
  stages: WorkflowStage[];
  transitions: WorkflowTransition[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowStage {
  id: string;
  workflowDefinitionId: string;
  name: string;
  label?: string;
  order: number;
  type: 'start' | 'end' | 'task' | 'approval' | 'condition';
  config?: Record<string, unknown>;
  positionX: number;
  positionY: number;
  assignableRoles?: string[];
  assignableUsers?: string[];
}

export interface WorkflowTransition {
  id: string;
  workflowDefinitionId: string;
  fromStageId: string;
  toStageId: string;
  name: string;
  label?: string;
  conditionExpression?: string;
  conditionConfig?: {
    field: string;
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in';
    value: unknown;
  };
  isAutomatic: boolean;
}

export interface WorkflowInstance {
  id: string;
  workflowDefinitionId: string;
  workflowDefinition?: WorkflowDefinition;
  entityType: string;
  entityId: string;
  currentStageId?: string;
  currentStage?: WorkflowStage;
  status: 'active' | 'completed' | 'terminated';
  context?: Record<string, unknown>;
  history: WorkflowHistory[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowHistory {
  id: string;
  workflowInstanceId: string;
  fromStageId?: string;
  toStageId?: string;
  action: string;
  comment?: string;
  userId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

// Approval Matrix
export interface ApprovalMatrix {
  id: string;
  name: string;
  entityType: string;
  description?: string;
  status: 'draft' | 'active' | 'archived';
  config?: Record<string, unknown>;
  levels: ApprovalMatrixLevel[];
  rules: ApprovalMatrixRule[];
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalMatrixLevel {
  id?: string;
  approvalMatrixId?: string;
  level?: number;
  name?: string;
  approvalType?: 'sequential' | 'parallel' | 'any';
  config?: Record<string, unknown>;
  approvers?: ApprovalMatrixApprover[];
}

export interface ApprovalMatrixApprover {
  id?: string;
  approvalMatrixLevelId?: string;
  approverType?: 'role' | 'user';
  approverId?: string;
  order?: number;
}

export interface ApprovalMatrixRule {
  id?: string;
  approvalMatrixId?: string;
  field?: string;
  operator?: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in';
  value?: string;
  priority?: number;
}

// Supplier Management
export interface Supplier {
  id: string;
  supplierNumber: string;
  name: string;
  nameAr?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  category?: string;
  approvedById?: string;
  approvalDate?: string;
  status: 'pending' | 'approved' | 'suspended' | 'blacklisted';
  lastScore?: number;
  lastEvaluationDate?: string;
  isActive: boolean;
  evaluations?: SupplierEvaluation[];
  createdAt: string;
  updatedAt: string;
}

export interface SupplierEvaluation {
  id: string;
  supplierId: string;
  evaluationDate: string;
  evaluatorId?: string;
  evaluator?: User;
  criteriaScores?: Record<string, unknown>;
  totalScore: number;
  comments?: string;
  createdAt: string;
}

// Customer Satisfaction
export interface CustomerSatisfactionSurvey {
  id: string;
  surveyNumber: string;
  title: string;
  description?: string;
  surveyType?: string;
  departmentId?: string;
  department?: Department;
  startDate: string;
  endDate?: string;
  status: 'draft' | 'active' | 'closed' | 'archived';
  responses?: CustomerSatisfactionResponse[];
  gapAnalyses?: SatisfactionGapAnalysis[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomerSatisfactionResponse {
  id: string;
  surveyId: string;
  respondentName?: string;
  respondentEmail?: string;
  department?: string;
  responseDate: string;
  scores: Record<string, unknown>;
  comments?: string;
  overallScore?: number;
  createdAt: string;
}

export interface SatisfactionGapAnalysis {
  id: string;
  surveyId: string;
  analysisDate: string;
  analyzedById?: string;
  analyzedBy?: User;
  overallScore?: number;
  targetScore?: number;
  gap?: number;
  gaps?: Record<string, unknown>;
  actionItems?: string;
  createdAt: string;
  updatedAt: string;
}

// Assets & Calibration
export interface Asset {
  id: string;
  assetNumber: string;
  name: string;
  nameAr?: string;
  model?: string;
  serialNumber?: string;
  category?: string;
  location?: string;
  departmentId?: string;
  department?: Department;
  ownerId?: string;
  owner?: User;
  purchaseDate?: string;
  warrantyExpiry?: string;
  manufacturer?: string;
  calibrationFrequencyDays?: number;
  lastCalibrationDate?: string;
  nextCalibrationDue?: string;
  status: 'active' | 'inactive' | 'under_maintenance' | 'retired' | 'lost';
  isActive: boolean;
  calibrations?: CalibrationRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface CalibrationRecord {
  id: string;
  assetId: string;
  calibrationNumber: string;
  calibrationDate: string;
  nextCalibrationDate?: string;
  calibratedBy?: string;
  certificateNumber?: string;
  result: 'pass' | 'fail' | 'conditional';
  notes?: string;
  performedById?: string;
  createdAt: string;
  updatedAt: string;
}

// Meetings
export interface Meeting {
  id: string;
  meetingNumber: string;
  title: string;
  meetingType?: string;
  departmentId?: string;
  department?: Department;
  organizedById?: string;
  organizedBy?: User;
  date: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  agenda?: string;
  attendees?: Record<string, unknown>;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  minutes?: MeetingMinute[];
  createdAt: string;
  updatedAt: string;
}

export interface MeetingMinute {
  id: string;
  meetingId: string;
  topic: string;
  discussion?: string;
  responsibleId?: string;
  responsible?: User;
  dueDate?: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

// Suggestions
export interface Suggestion {
  id: string;
  suggestionNumber: string;
  title: string;
  description: string;
  submittedById?: string;
  submittedBy?: User;
  departmentId?: string;
  department?: Department;
  category?: string;
  impact?: string;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'implemented';
  reviewedById?: string;
  reviewedBy?: User;
  reviewDate?: string;
  reviewNotes?: string;
  implementedDate?: string;
  createdAt: string;
  updatedAt: string;
}

// Training
export interface TrainingPlan {
  id: string;
  planNumber: string;
  title: string;
  description?: string;
  departmentId?: string;
  department?: Department;
  year: number;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  courses?: TrainingCourse[];
  createdAt: string;
  updatedAt: string;
}

export interface TrainingCourse {
  id: string;
  courseNumber: string;
  title: string;
  description?: string;
  planId?: string;
  plan?: TrainingPlan;
  provider?: string;
  startDate?: string;
  endDate?: string;
  duration?: number;
  durationUnit?: string;
  cost?: number;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  enrollments?: TrainingEnrollment[];
  createdAt: string;
  updatedAt: string;
}

export interface TrainingEnrollment {
  id: string;
  courseId: string;
  userId?: string;
  user?: User;
  enrollmentDate: string;
  status: 'enrolled' | 'in_progress' | 'completed' | 'dropped';
  completionDate?: string;
  score?: number;
  certificateUrl?: string;
  hours?: number;
  evaluations?: TrainingEvaluation[];
  createdAt: string;
}

export interface TrainingEvaluation {
  id: string;
  enrollmentId: string;
  evaluationDate: string;
  effectivenessLevel?: number;
  feedback?: string;
  createdAt: string;
}

// OHS - Occupational Health & Safety
export interface OhsHazard {
  id: string;
  hazardNumber: string;
  title: string;
  description?: string;
  riskLevel?: string;
  location?: string;
  departmentId?: string;
  department?: Department;
  identifiedById?: string;
  identifiedBy?: User;
  identificationDate: string;
  controlMeasures?: string;
  status: 'identified' | 'assessed' | 'controlled' | 'monitoring' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface OhsIncident {
  id: string;
  incidentNumber: string;
  title: string;
  description?: string;
  incidentDate: string;
  incidentType: 'accident' | 'near_miss' | 'unsafe_act' | 'unsafe_condition' | 'illness';
  severity?: string;
  location?: string;
  reportedById?: string;
  reportedBy?: User;
  departmentId?: string;
  department?: Department;
  immediateActions?: string;
  status: 'reported' | 'investigating' | 'action_taken' | 'closed';
  investigations?: OhsIncidentInvestigation[];
  createdAt: string;
  updatedAt: string;
}

export interface OhsIncidentInvestigation {
  id: string;
  incidentId: string;
  investigationDate: string;
  investigatorId?: string;
  investigator?: User;
  rootCause?: string;
  findings?: string;
  recommendations?: string;
  status: 'open' | 'in_progress' | 'completed';
  createdAt: string;
  updatedAt: string;
}

// Dashboard Layout
export interface DashboardWidgetConfig {
  id: string;
  title: string;
  visible: boolean;
  order: number;
  type: string;
  config?: Record<string, unknown>;
}

export interface DashboardGridLayout {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  static?: boolean;
}

export interface DashboardLayoutConfig {
  id: string;
  userId: string;
  name: string;
  isDefault: boolean;
  widgets: DashboardWidgetConfig[];
  layouts: DashboardGridLayout[];
  createdAt: string;
  updatedAt: string;
}

// Predictive Analytics
export interface TrendAnalysisResult {
  period: string;
  totalNcrs: number;
  openNcrs: number;
  closedNcrs: number;
  avgClosureDays: number;
  byRiskLevel: Record<string, number>;
  byDepartment: Record<string, number>;
  byProcessArea: Record<string, number>;
}

export interface ForecastDataPoint {
  month: string;
  predicted: number;
  lowerBound?: number;
  upperBound?: number;
}

export interface ForecastResult {
  forecast: ForecastDataPoint[];
  confidence: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  changePercent: number;
  recommendations: string[];
}

export interface AnomalyItem {
  id: string;
  ncrNumber: string;
  description: string;
  severity: string;
  riskLevel: string;
  zScore: number;
  reason: string;
}

export interface AnomalyDetectionResult {
  anomalies: AnomalyItem[];
  summary: {
    totalAnalyzed: number;
    anomaliesFound: number;
    anomalyRate: number;
    commonPatterns: string[];
  };
}

export interface DepartmentRisk {
  departmentId: string;
  departmentName: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  ncrCount: number;
  findingCount: number;
  avgClosureDays: number;
  trend: 'improving' | 'stable' | 'declining';
  factors: { name: string; contribution: number }[];
}
