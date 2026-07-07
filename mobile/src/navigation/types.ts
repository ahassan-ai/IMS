export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
};

export type MainTabParamList = {
  DashboardTab: undefined;
  AuditsTab: undefined;
  FindingsTab: undefined;
  NCRsTab: undefined;
  DocumentsTab: undefined;
  ProfileTab: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
  AuditDetail: { auditId: string };
  CreateFinding: { auditId: string };
  FindingDetail: { findingId: string };
  NcrDetail: { ncrId: string };
  DocumentDetail: { documentId: string };
  AssetDetail: { assetId: string };
  Scan: undefined;
  SignatureCapture: { sourceType: string; sourceId: string };
  Meeting: { auditId: string; meetingType: 'opening' | 'closing' };
  Signatures: undefined;
};

export type AuditStackParamList = {
  AuditList: undefined;
  AuditDetail: { auditId: string };
  CreateFinding: { auditId: string };
  FindingDetail: { findingId: string };
  NcrDetail: { ncrId: string };
  DocumentDetail: { documentId: string };
  AssetDetail: { assetId: string };
  Scan: undefined;
  SignatureCapture: { sourceType: string; sourceId: string };
  Meeting: { auditId: string; meetingType: 'opening' | 'closing' };
};
