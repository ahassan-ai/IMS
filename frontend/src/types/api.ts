export interface ApiResponse<T> {
  data: T;
  message?: string;
  statusCode?: number;
  success?: boolean;
}

export type CertificateStatus = 'active' | 'expired' | 'suspended' | 'withdrawn';

export interface AuditProgram {
  id?: string;
  year?: number;
  name?: string;
  description?: string;
  status?: string;
  riskBased?: boolean;
  createdById?: string;
  approvedById?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuditAttachment {
  id?: string;
  auditId?: string;
  fileName?: string;
  filePath?: string;
  fileSize?: number;
  mimeType?: string;
  uploadedById?: string;
  createdAt?: string;
}

export interface NcrInvestigation {
  id?: string;
  ncrId?: string;
  findings?: string;
  investigatedById?: string;
  investigationDate?: string;
  createdAt?: string;
}

export interface NcrVerification {
  id?: string;
  ncrId?: string;
  method?: string;
  result?: string;
  verifiedById?: string;
  verifiedDate?: string;
  effectiveDate?: string;
  createdAt?: string;
}

export interface DigitalSignature {
  id?: string;
  findingId?: string;
  ncrId?: string;
  capaId?: string;
  userId?: string;
  signatureData?: string;
  signedAt?: string;
  createdAt?: string;
}

export interface CapaEffectivenessEvaluation {
  id?: string;
  capaId?: string;
  rating?: string;
  criteria?: string;
  result?: string;
  evidence?: string;
  evaluatedById?: string;
  evaluationDate?: string;
  notes?: string;
  createdAt?: string;
}

export interface RiskEscalation {
  id?: string;
  riskId?: string;
  level?: string;
  reason?: string;
  escalatedToId?: string;
  escalatedAt?: string;
  resolvedAt?: string;
  status?: string;
  createdAt?: string;
}

export interface RiskFindingLink {
  id?: string;
  riskId?: string;
  findingId?: string;
  createdAt?: string;
}

export interface AuditorCertification {
  id?: string;
  auditorId?: string;
  certificationName?: string;
  issuingBody?: string;
  issueDate?: string;
  expiryDate?: string;
  createdAt?: string;
}

export interface AuditorCompetenceRecord {
  id?: string;
  auditorId?: string;
  competenceArea?: string;
  proficiencyLevel?: string;
  lastAssessedDate?: string;
  assessorId?: string;
  createdAt?: string;
}

export interface AuditorTrainingRecord {
  id?: string;
  auditorId?: string;
  trainingName?: string;
  provider?: string;
  date?: string;
  expiryDate?: string;
  certificateUrl?: string;
  createdAt?: string;
}

export interface ChecklistSection {
  id?: string;
  templateId?: string;
  title?: string;
  description?: string;
  sortOrder?: number;
  createdAt?: string;
}

export interface ApprovalMatrixLevel {
  id?: string;
  approvalMatrixId?: string;
  level?: number;
  name?: string;
  approvalType?: string;
  config?: Record<string, unknown>;
  createdAt?: string;
}

export interface ApprovalMatrixRule {
  id?: string;
  approvalMatrixId?: string;
  field?: string;
  operator?: string;
  value?: string;
  priority?: number;
  createdAt?: string;
}

export interface Permission {
  id?: string;
  name?: string;
  slug?: string;
  module?: string;
  action?: string;
  createdAt?: string;
}

export interface DocumentAuditLink {
  id?: string;
  documentId?: string;
  auditId?: string;
  createdAt?: string;
}

export interface Document {
  id?: string;
  documentNumber?: string;
  code?: string | null;
  title?: string;
  type?: string;
  departmentId?: string | null;
  ownerId?: string | null;
  isoClauseId?: string | null;
  currentVersion?: number;
  status?: string;
  issueDate?: string | null;
  pageCount?: number | null;
  lastModifiedDate?: string | null;
  keywords?: string[] | null;
  format?: string | null;
  media?: string | null;
  language?: string | null;
  retentionPeriod?: string | null;
  department?: Department | null;
  owner?: User | null;
  versions?: DocumentVersion[];
  auditLinks?: DocumentAuditLink[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DocumentVersion {
  id?: string;
  documentId?: string;
  versionNumber?: number;
  filePath?: string;
  changeSummary?: string | null;
  approvedById?: string | null;
  approvedAt?: string | null;
  createdById?: string | null;
  document?: Document;
  createdBy?: User | null;
  createdAt?: string;
}

export interface Audit {
  id?: string;
  auditNumber?: string;
  programId?: string | null;
  auditType?: string;
  title?: string;
  scope?: string | null;
  objectives?: string | null;
  criteria?: string | null;
  status?: string;
  departmentId?: string | null;
  processId?: string | null;
  projectId?: string | null;
  siteId?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  scheduledStart?: string | null;
  scheduledEnd?: string | null;
  leadAuditorId?: string | null;
  isRecurring?: boolean;
  recurrenceRule?: string | null;
  parentAuditId?: string | null;
  riskLevel?: string | null;
  openingMeeting?: Record<string, unknown> | null;
  closingMeeting?: Record<string, unknown> | null;
  createdById?: string | null;
  approvedById?: string | null;
  program?: AuditProgram | null;
  department?: Department | null;
  project?: Project | null;
  site?: Site | null;
  leadAuditor?: User | null;
  createdBy?: User | null;
  approvedBy?: User | null;
  auditors?: User[];
  auditees?: User[];
  clauses?: IsoClause[];
  agendas?: AuditAgenda[];
  risks?: AuditRisk[];
  calendarEvents?: AuditCalendarEvent[];
  followUps?: AuditFollowUp[];
  activityLogs?: AuditActivityLog[];
  attachments?: AuditAttachment[];
  findings?: Finding[];
  ncrs?: Ncr[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AuditAgenda {
  id?: string;
  auditId?: string;
  type?: string;
  title?: string;
  description?: string | null;
  startTime?: string | null;
  durationMinutes?: number | null;
  responsible?: string | null;
  area?: string | null;
  sortOrder?: number;
  audit?: Audit;
  createdAt?: string;
}

export interface AuditRisk {
  id?: string;
  auditId?: string;
  riskDescription?: string;
  likelihood?: string;
  impact?: string;
  mitigation?: string | null;
  status?: string;
  audit?: Audit;
  createdAt?: string;
}

export interface AuditFollowUp {
  id?: string;
  auditId?: string;
  ownerId?: string | null;
  dueDate?: string | null;
  notes?: string | null;
  status?: string;
  verificationDate?: string | null;
  verificationResult?: string | null;
  closureRecommendedById?: string | null;
  closureApprovedById?: string | null;
  audit?: Audit;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuditActivityLog {
  id?: string;
  auditId?: string;
  action?: string;
  description?: string | null;
  userId?: string | null;
  userDisplayName?: string | null;
  icon?: string | null;
  iconBg?: string | null;
  audit?: Audit;
  createdAt?: string;
}

export interface AuditCalendarEvent {
  id?: string;
  auditId?: string;
  title?: string;
  start?: string;
  end?: string;
  allDay?: boolean;
  color?: string | null;
  audit?: Audit;
  createdAt?: string;
}

export interface Finding {
  id?: string;
  findingNumber?: string;
  auditId?: string;
  clauseId?: string;
  checklistResponseId?: string | null;
  description?: string;
  evidence?: string | null;
  documentId?: string | null;
  severity?: string;
  departmentId?: string;
  responsibleUserId?: string | null;
  dueDate?: string;
  status?: string;
  createdById?: string | null;
  closedAt?: string | null;
  closedById?: string | null;
  electronicSignatureRequired?: boolean;
  audit?: Audit;
  clause?: IsoClause;
  document?: Document | null;
  department?: Department;
  responsibleUser?: User | null;
  createdBy?: User | null;
  signatures?: DigitalSignature[];
  ncr?: Ncr | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Ncr {
  id?: string;
  ncrNumber?: string;
  findingId?: string;
  auditId?: string;
  clauseId?: string;
  description?: string;
  evidence?: string | null;
  riskLevel?: string;
  rootCause?: string | null;
  rootCauseMethod?: string | null;
  responsibleOwnerId?: string | null;
  dueDate?: string;
  status?: string;
  openedDate?: string | null;
  closedDate?: string | null;
  electronicSignatureRequired?: boolean;
  finding?: Finding;
  audit?: Audit;
  clause?: IsoClause;
  responsibleOwner?: User | null;
  signatures?: DigitalSignature[];
  investigations?: NcrInvestigation[];
  verifications?: NcrVerification[];
  capa?: CapaRecord | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CapaRecord {
  id?: string;
  capaNumber?: string;
  ncrId?: string;
  type?: string;
  title?: string;
  description?: string | null;
  rootCauseMethod?: string | null;
  rootCauseDescription?: string | null;
  actionPlan?: string | null;
  responsiblePersonId?: string | null;
  dueDate?: string;
  status?: string;
  effectivenessRating?: string | null;
  electronicSignatureRequired?: boolean;
  createdById?: string | null;
  closedAt?: string | null;
  ncr?: Ncr;
  responsiblePerson?: User | null;
  createdBy?: User | null;
  signatures?: DigitalSignature[];
  actions?: CapaAction[];
  evaluations?: CapaEffectivenessEvaluation[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CapaAction {
  id?: string;
  capaId?: string;
  description?: string;
  responsibleUserId?: string | null;
  dueDate?: string;
  status?: string;
  completedAt?: string | null;
  notes?: string | null;
  capa?: CapaRecord;
  responsibleUser?: User | null;
  createdAt?: string;
}

export interface User {
  id?: string;
  email?: string;
  passwordHash?: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string | null;
  departmentId?: string | null;
  siteId?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  isActive?: boolean;
  lastLogin?: string | null;
  loginAttempts?: number;
  lockedUntil?: string | null;
  emailNotifications?: boolean;
  smsNotifications?: boolean;
  whatsappNotifications?: boolean;
  auditReminders?: boolean;
  ncrAlerts?: boolean;
  capaUpdates?: boolean;
  documentApprovals?: boolean;
  department?: Department | null;
  site?: Site | null;
  roles?: Role[];
  createdAudits?: Audit[];
  createdFindings?: Finding[];
  responsibleNcrs?: Ncr[];
  responsibleCapas?: CapaRecord[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Role {
  id?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  isSystem?: boolean;
  permissions?: Permission[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Department {
  id?: string;
  name?: string;
  code?: string;
  parentId?: string | null;
  managerId?: string | null;
  isActive?: boolean;
  parent?: Department | null;
  children?: Department[];
  manager?: User | null;
  createdAt?: string;
}

export interface Site {
  id?: string;
  name?: string;
  code?: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  managerId?: string | null;
  isActive?: boolean;
  manager?: User | null;
  createdAt?: string;
}

export interface Project {
  id?: string;
  name?: string;
  code?: string;
  siteId?: string | null;
  departmentId?: string;
  startDate?: string | null;
  endDate?: string | null;
  status?: string;
  site?: Site | null;
  department?: Department;
  createdAt?: string;
}

export interface Organization {
  id?: string;
  name?: string;
  code?: string;
  nameAr?: string | null;
  description?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  postalCode?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  logoUrl?: string | null;
  taxNumber?: string | null;
  commercialRegisterNumber?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Risk {
  id?: string;
  riskNumber?: string;
  title?: string;
  description?: string;
  riskCategory?: string;
  sourceType?: string | null;
  sourceId?: string | null;
  likelihood?: string;
  impact?: string;
  riskLevel?: string;
  treatmentStrategy?: string | null;
  residualLikelihood?: string | null;
  residualImpact?: string | null;
  residualRiskLevel?: string | null;
  ownerId?: string | null;
  status?: string;
  owner?: User | null;
  escalations?: RiskEscalation[];
  findingLinks?: RiskFindingLink[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Auditor {
  id?: string;
  userId?: string | null;
  fullName?: string;
  employeeId?: string;
  email?: string;
  phone?: string | null;
  departmentId?: string | null;
  position?: string | null;
  type?: string;
  status?: string;
  qualificationLevel?: string | null;
  yearsExperience?: number | null;
  isActive?: boolean;
  auditCount?: number;
  lastAuditDate?: string | null;
  user?: User | null;
  department?: Department | null;
  certifications?: AuditorCertification[];
  competenceRecords?: AuditorCompetenceRecord[];
  trainingRecords?: AuditorTrainingRecord[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IsoStandard {
  id?: string;
  name?: string;
  code?: string;
  version?: string;
  description?: string | null;
  status?: string;
  clauses?: IsoClause[];
  createdAt?: string;
}

export interface IsoClause {
  id?: string;
  standardId?: string;
  clauseNumber?: string;
  title?: string;
  description?: string | null;
  parentId?: string | null;
  standard?: IsoStandard;
  parent?: IsoClause | null;
  children?: IsoClause[];
  createdAt?: string;
}

export interface ChecklistTemplate {
  id?: string;
  name?: string;
  description?: string | null;
  standardId?: string | null;
  departmentId?: string | null;
  version?: number;
  isActive?: boolean;
  standard?: IsoStandard | null;
  department?: Department | null;
  sections?: ChecklistSection[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ApprovalMatrix {
  id?: string;
  name?: string;
  entityType?: string;
  description?: string | null;
  status?: string;
  config?: Record<string, unknown> | null;
  levels?: ApprovalMatrixLevel[];
  rules?: ApprovalMatrixRule[];
  createdAt?: string;
  updatedAt?: string;
}

export interface KnowledgeArticle {
  id?: string;
  articleNumber?: string;
  title?: string;
  type?: string;
  content?: string;
  category?: string | null;
  sourceType?: string | null;
  sourceId?: string | null;
  tags?: string[] | null;
  status?: string;
  authorId?: string | null;
  departmentId?: string | null;
  standard?: string | null;
  clause?: string | null;
  author?: User | null;
  department?: Department | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrganizationCertificate {
  id?: string;
  certificateNumber?: string;
  issuingBody?: string;
  issueDate?: string;
  expiryDate?: string | null;
  scope?: string | null;
  status?: CertificateStatus;
  attachmentUrl?: string | null;
  notes?: string | null;
  standardId?: string | null;
  standard?: IsoStandard | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Notification {
  id?: string;
  userId?: string | null;
  title?: string;
  message?: string;
  type?: string;
  sourceType?: string | null;
  sourceId?: string | null;
  isRead?: boolean;
  readAt?: string | null;
  user?: User | null;
  createdAt?: string;
}
