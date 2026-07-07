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

export interface Organization {
  id: string;
  name: string;
  code: string;
  nameAr?: string;
  address?: string;
  city?: string;
  country?: string;
  logoUrl?: string;
  isActive: boolean;
}

export interface Audit {
  id: string;
  auditNumber: string;
  programId?: string;
  auditType: string;
  title: string;
  scope?: string;
  objectives?: string;
  status: string;
  departmentId?: string;
  siteId?: string;
  startDate?: string;
  endDate?: string;
  scheduledStart?: string;
  scheduledEnd?: string;
  leadAuditorId?: string;
  riskLevel?: string;
  leadAuditor?: User;
  department?: Department;
  site?: Site;
  auditors?: User[];
  auditees?: User[];
  findings?: Finding[];
  ncrs?: Ncr[];
  createdAt: string;
  updatedAt: string;
}

export interface Finding {
  id: string;
  findingNumber: string;
  auditId: string;
  clauseId?: string;
  description: string;
  evidence?: string;
  severity: string;
  departmentId: string;
  responsibleUserId?: string;
  dueDate: string;
  status: string;
  electronicSignatureRequired?: boolean;
  audit?: Audit;
  department?: Department;
  responsibleUser?: User;
  signatures?: DigitalSignature[];
  ncr?: Ncr;
  createdAt: string;
  updatedAt: string;
}

export interface Ncr {
  id: string;
  ncrNumber: string;
  findingId?: string;
  auditId: string;
  description: string;
  evidence?: string;
  riskLevel: string;
  rootCause?: string;
  responsibleOwnerId?: string;
  dueDate: string;
  status: string;
  electronicSignatureRequired?: boolean;
  finding?: Finding;
  audit?: Audit;
  responsibleOwner?: User;
  signatures?: DigitalSignature[];
  capa?: CapaRecord;
  createdAt: string;
  updatedAt: string;
}

export interface CapaRecord {
  id: string;
  capaNumber: string;
  ncrId?: string;
  type: string;
  title: string;
  description?: string;
  actionPlan?: string;
  responsiblePersonId?: string;
  dueDate: string;
  status: string;
  electronicSignatureRequired?: boolean;
  signatures?: DigitalSignature[];
  createdAt: string;
  updatedAt: string;
}

export interface DigitalSignature {
  id: string;
  userId?: string;
  user?: User;
  sourceType: string;
  sourceId: string;
  signatureData: string;
  signatureType: string;
  signedAt: string;
  createdAt: string;
}

export interface Document {
  id: string;
  documentNumber: string;
  code?: string;
  title: string;
  type: string;
  departmentId?: string;
  ownerId?: string;
  currentVersion: number;
  status: string;
  issueDate?: string;
  lastModifiedDate?: string;
  department?: Department;
  owner?: User;
  versions?: DocumentVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  filePath?: string;
  changeSummary?: string;
  createdAt: string;
}

export interface Asset {
  id: string;
  assetNumber: string;
  name: string;
  type: string;
  model?: string;
  serialNumber?: string;
  barcode?: string;
  departmentId?: string;
  siteId?: string;
  status: string;
  location?: string;
  purchaseDate?: string;
  lastCalibrationDate?: string;
  nextCalibrationDate?: string;
  department?: Department;
  site?: Site;
  createdAt: string;
  updatedAt: string;
}

export interface Auditor {
  id: string;
  userId?: string;
  fullName: string;
  employeeId: string;
  email: string;
  phone?: string;
  departmentId?: string;
  position?: string;
  type: string;
  status: string;
  qualificationLevel?: string;
  isActive: boolean;
  auditCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuditStats {
  total: number;
  byStatus: Record<string, number>;
  byType: Record<string, number>;
  upcoming: number;
  overdue: number;
}
