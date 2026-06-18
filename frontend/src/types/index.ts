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
  action: 'create' | 'read' | 'update' | 'delete' | 'approve' | 'verify';
}

export interface Department {
  id: string;
  name: string;
  code: string;
  managerId?: string;
  manager?: User;
  siteId?: string;
  site?: Site;
  isActive: boolean;
}

export interface Site {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  country: string;
  isActive: boolean;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  department?: Department;
  startDate: string;
  endDate?: string;
  isActive: boolean;
}

export interface AuditProgram {
  id: string;
  name: string;
  description: string;
  year: number;
  frequency: 'monthly' | 'quarterly' | 'semi_annual' | 'annual' | 'risk_based';
  standards: string[];
  departments: string[];
  sites: string[];
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  audits?: Audit[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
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
  project?: any;
  siteId?: string;
  site?: Site;
  leadAuditorId: string;
  leadAuditor?: any;
  auditorTeamIds: string[];
  auditorTeam?: any[];
  auditors?: any[];
  auditeeIds: string[];
  auditees?: User[];
  checklistTemplateId?: string;
  checklistTemplate?: ChecklistTemplate;
  findings?: Finding[];
  ncrs?: Ncr[];
  agendas?: AuditAgendaItem[];
  risks?: Risk[];
  documents?: Document[];
  followUps?: any[];
  activityLogs?: any[];
  attachments?: any[];
  conclusion?: string;
  report?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditAgendaItem {
  id: string;
  auditId: string;
  timeSlot: string;
  activity: string;
  responsible: string;
  processName: string;
  processOwner: string;
  plannedTime: string;
  actualTime?: string;
  sortOrder: number;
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

export interface IsoClause {
  id: string;
  standardId: string;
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
  phone: string;
  departmentId?: string;
  department?: Department;
  position: string;
  type: 'lead' | 'internal' | 'external';
  certifications: AuditorCertification[];
  trainingRecords: TrainingRecord[];
  competenceAreas: CompetenceArea[];
  lastAuditDate?: string;
  auditCount: number;
  status: 'active' | 'inactive' | 'on_leave';
  createdAt: string;
  updatedAt: string;
}

export interface AuditorCertification {
  id: string;
  auditorId: string;
  name: string;
  issuingBody: string;
  issueDate: string;
  expiryDate?: string;
  certificationNumber: string;
  attachments: Attachment[];
}

export interface TrainingRecord {
  id: string;
  auditorId: string;
  title: string;
  provider: string;
  trainingDate: string;
  duration: number;
  type: string;
  description?: string;
  attachments: Attachment[];
}

export interface CompetenceArea {
  id: string;
  auditorId: string;
  name: string;
  proficiencyLevel: 'basic' | 'intermediate' | 'advanced' | 'expert';
  lastAssessedDate?: string;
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
  reference: string;
  type: 'legal' | 'regulatory' | 'contractual' | 'other';
  description: string;
  departmentId?: string;
  department?: Department;
  status: 'compliant' | 'partially_compliant' | 'non_compliant' | 'not_assessed';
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
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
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
  metadata?: Record<string, any>;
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
  format: 'pdf' | 'excel' | 'pptx' | 'docx';
  departments?: string[];
  standards?: string[];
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
  config?: Record<string, any>;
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
  config?: Record<string, any>;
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
    value: any;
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
  context?: Record<string, any>;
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
  metadata?: Record<string, any>;
  createdAt: string;
}

// Approval Matrix
export interface ApprovalMatrix {
  id: string;
  name: string;
  entityType: string;
  description?: string;
  status: 'draft' | 'active' | 'archived';
  config?: Record<string, any>;
  levels: ApprovalMatrixLevel[];
  rules: ApprovalMatrixRule[];
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalMatrixLevel {
  id: string;
  approvalMatrixId: string;
  level: number;
  name: string;
  approvalType: 'sequential' | 'parallel' | 'any';
  config?: Record<string, any>;
  approvers: ApprovalMatrixApprover[];
}

export interface ApprovalMatrixApprover {
  id: string;
  approvalMatrixLevelId: string;
  approverType: 'role' | 'user';
  approverId: string;
  order: number;
}

export interface ApprovalMatrixRule {
  id: string;
  approvalMatrixId: string;
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in';
  value: string;
  priority: number;
}
