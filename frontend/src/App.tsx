import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUIStore } from '@/stores/uiStore';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import ProtectedRoute from '@/features/auth/ProtectedRoute';
import LoginPage from '@/features/auth/LoginPage';
import RegisterPage from '@/features/auth/RegisterPage';
import ForgotPasswordPage from '@/features/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/features/auth/ResetPasswordPage';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const GovernanceDashboardPage = lazy(() => import('@/features/governance/GovernanceDashboardPage'));
const AuditProgramList = lazy(() => import('@/features/audit-program/AuditProgramList'));
const AuditProgramForm = lazy(() => import('@/features/audit-program/AuditProgramForm'));
const AuditScheduleView = lazy(() => import('@/features/audit-program/AuditScheduleView'));
const AuditCriteriaView = lazy(() => import('@/features/audit-program/AuditCriteriaView'));
const AuditMatrixView = lazy(() => import('@/features/audit-program/AuditMatrixView'));
const AuditList = lazy(() => import('@/features/audit-management/AuditList'));
const AuditForm = lazy(() => import('@/features/audit-management/AuditForm'));
const AuditDetail = lazy(() => import('@/features/audit-management/AuditDetail'));
const AuditPlanView = lazy(() => import('@/features/audit-planning/AuditPlanView'));
const AuditAgendaBuilder = lazy(() => import('@/features/audit-planning/AuditAgendaBuilder'));
const OpeningMeetingTemplate = lazy(() => import('@/features/audit-planning/OpeningMeetingTemplate'));
const ClosingMeetingTemplate = lazy(() => import('@/features/audit-planning/ClosingMeetingTemplate'));
const ChecklistTemplateList = lazy(() => import('@/features/checklist-engine/ChecklistTemplateList'));
const ChecklistTemplateBuilder = lazy(() => import('@/features/checklist-engine/ChecklistTemplateBuilder'));
const ChecklistExecution = lazy(() => import('@/features/checklist-engine/ChecklistExecution'));
const ChecklistResponseView = lazy(() => import('@/features/checklist-engine/ChecklistResponseView'));
const FindingList = lazy(() => import('@/features/findings/FindingList'));
const FindingForm = lazy(() => import('@/features/findings/FindingForm'));
const FindingDetail = lazy(() => import('@/features/findings/FindingDetail'));
const NcrList = lazy(() => import('@/features/ncr/NcrList'));
const NcrForm = lazy(() => import('@/features/ncr/NcrForm'));
const NcrDetail = lazy(() => import('@/features/ncr/NcrDetail'));
const CapaList = lazy(() => import('@/features/capa/CapaList'));
const CapaForm = lazy(() => import('@/features/capa/CapaForm'));
const CapaDetail = lazy(() => import('@/features/capa/CapaDetail'));
const AuditorList = lazy(() => import('@/features/auditor-management/AuditorList'));
const AuditorForm = lazy(() => import('@/features/auditor-management/AuditorForm'));
const AuditorDetail = lazy(() => import('@/features/auditor-management/AuditorDetail'));
const DocumentList = lazy(() => import('@/features/document-control/DocumentList'));
const DocumentForm = lazy(() => import('@/features/document-control/DocumentForm'));
const DocumentDetail = lazy(() => import('@/features/document-control/DocumentDetail'));
const VersionCompare = lazy(() => import('@/features/document-control/VersionCompare'));
const DocumentRegisters = lazy(() => import('@/features/document-control/DocumentRegisters'));
const RiskRegister = lazy(() => import('@/features/risk-management/RiskRegister'));
const RiskForm = lazy(() => import('@/features/risk-management/RiskForm'));
const RiskDetail = lazy(() => import('@/features/risk-management/RiskDetail'));
const OpportunityRegister = lazy(() => import('@/features/risk-management/OpportunityRegister'));
const ComplianceObligations = lazy(() => import('@/features/risk-management/ComplianceObligations'));
const ComplianceObligationForm = lazy(() => import('@/features/risk-management/ComplianceObligationForm'));
const RiskMatrix = lazy(() => import('@/features/risk-management/RiskMatrix'));
const ReviewList = lazy(() => import('@/features/management-review/ReviewList'));
const ReviewForm = lazy(() => import('@/features/management-review/ReviewForm'));
const ReviewDetail = lazy(() => import('@/features/management-review/ReviewDetail'));
const ReportGenerator = lazy(() => import('@/features/reporting/ReportGenerator'));
const ReportPreview = lazy(() => import('@/features/reporting/ReportPreview'));
const MyReports = lazy(() => import('@/features/reporting/MyReports'));
const ReportBuilder = lazy(() => import('@/features/reporting/ReportBuilder'));
const ScheduledReports = lazy(() => import('@/features/reporting/ScheduledReports'));
const AiAssistant = lazy(() => import('@/features/ai-assistant/AiAssistant'));
const PredictiveAnalyticsPage = lazy(() => import('@/features/predictive-analytics/PredictiveAnalyticsPage'));
const RoleList = lazy(() => import('@/features/role-management/RoleList'));
const RoleForm = lazy(() => import('@/features/role-management/RoleForm'));
const UserList = lazy(() => import('@/features/user-management/UserList'));
const UserForm = lazy(() => import('@/features/user-management/UserForm'));
const UserDetail = lazy(() => import('@/features/user-management/UserDetail'));
const OrganizationList = lazy(() => import('@/features/organization-management/OrganizationList'));
const OrganizationForm = lazy(() => import('@/features/organization-management/OrganizationForm'));
const DepartmentList = lazy(() => import('@/features/department-management/DepartmentList'));
const DepartmentForm = lazy(() => import('@/features/department-management/DepartmentForm'));
const SiteList = lazy(() => import('@/features/site-management/SiteList'));
const SiteForm = lazy(() => import('@/features/site-management/SiteForm'));
const IsoStandardList = lazy(() => import('@/features/iso-standards/IsoStandardList'));
const IsoStandardForm = lazy(() => import('@/features/iso-standards/IsoStandardForm'));
const ClauseList = lazy(() => import('@/features/iso-standards/ClauseList'));
const ClausesPage = lazy(() => import('@/features/clauses/ClausesPage'));
const ProjectList = lazy(() => import('@/features/project-management/ProjectList'));
const ProjectForm = lazy(() => import('@/features/project-management/ProjectForm'));
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'));
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage'));
const WorkflowList = lazy(() => import('@/features/workflow-designer/WorkflowList'));
const WorkflowDesigner = lazy(() => import('@/features/workflow-designer/WorkflowDesigner'));
const WorkflowInstanceView = lazy(() => import('@/features/workflow-designer/WorkflowInstanceView'));
const ApprovalMatrixList = lazy(() => import('@/features/approval-matrix/ApprovalMatrixList'));
const ApprovalMatrixForm = lazy(() => import('@/features/approval-matrix/ApprovalMatrixForm'));
const KnowledgeList = lazy(() => import('@/features/knowledge-management/KnowledgeList'));
const KnowledgeForm = lazy(() => import('@/features/knowledge-management/KnowledgeForm'));
const KnowledgeDetail = lazy(() => import('@/features/knowledge-management/KnowledgeDetail'));
const SearchPage = lazy(() => import('@/features/search/SearchPage'));
const CertificateList = lazy(() => import('@/features/certificates/CertificateList'));
const CertificateForm = lazy(() => import('@/features/certificates/CertificateForm'));
const SupplierList = lazy(() => import('@/features/supplier-management/SupplierList'));
const SupplierForm = lazy(() => import('@/features/supplier-management/SupplierForm'));
const SupplierDetail = lazy(() => import('@/features/supplier-management/SupplierDetail'));
const SurveyList = lazy(() => import('@/features/customer-satisfaction/SurveyList'));
const SurveyForm = lazy(() => import('@/features/customer-satisfaction/SurveyForm'));
const SurveyDetail = lazy(() => import('@/features/customer-satisfaction/SurveyDetail'));
const AssetList = lazy(() => import('@/features/asset-management/AssetList'));
const AssetForm = lazy(() => import('@/features/asset-management/AssetForm'));
const AssetDetail = lazy(() => import('@/features/asset-management/AssetDetail'));
const MeetingList = lazy(() => import('@/features/meeting-management/MeetingList'));
const MeetingForm = lazy(() => import('@/features/meeting-management/MeetingForm'));
const MeetingDetail = lazy(() => import('@/features/meeting-management/MeetingDetail'));
const MeetingCalendarView = lazy(() => import('@/features/meeting-management/MeetingCalendarView'));
const SuggestionList = lazy(() => import('@/features/suggestion-system/SuggestionList'));
const SuggestionForm = lazy(() => import('@/features/suggestion-system/SuggestionForm'));
const SuggestionDetail = lazy(() => import('@/features/suggestion-system/SuggestionDetail'));
const TrainingPlanList = lazy(() => import('@/features/training-management/TrainingPlanList'));
const TrainingPlanForm = lazy(() => import('@/features/training-management/TrainingPlanForm'));
const TrainingPlanDetail = lazy(() => import('@/features/training-management/TrainingPlanDetail'));
const OhsHazardList = lazy(() => import('@/features/ohs-management/OhsHazardList'));
const OhsHazardForm = lazy(() => import('@/features/ohs-management/OhsHazardForm'));
const OhsHazardDetail = lazy(() => import('@/features/ohs-management/OhsHazardDetail'));
const OhsIncidentList = lazy(() => import('@/features/ohs-management/OhsIncidentList'));
const OhsIncidentForm = lazy(() => import('@/features/ohs-management/OhsIncidentForm'));
const OhsIncidentDetail = lazy(() => import('@/features/ohs-management/OhsIncidentDetail'));
const AdminBackupPage = lazy(() => import('@/features/admin-backup/AdminBackupPage'));

function MemoizedLazyPage({ Component }: { Component: React.LazyExoticComponent<React.ComponentType<any>> }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner fullScreen />}>
        <Component />
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  const { i18n } = useTranslation();
  const { setDirection, theme } = useUIStore();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => navigate('/login', { replace: true });
    window.addEventListener('auth:expired', handler);
    return () => window.removeEventListener('auth:expired', handler);
  }, [navigate]);

  useEffect(() => {
    const dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
    setDirection(dir);
  }, [i18n.language, setDirection]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <ErrorBoundary>
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<MemoizedLazyPage Component={DashboardPage} />} />
        <Route path="governance" element={<MemoizedLazyPage Component={GovernanceDashboardPage} />} />
        <Route path="audit-programs" element={
          <ProtectedRoute requiredPermission={{ module: 'program', action: 'read' }}>
            <MemoizedLazyPage Component={AuditProgramList} />
          </ProtectedRoute>
        } />
        <Route path="audit-programs/new" element={
          <ProtectedRoute requiredPermission={{ module: 'program', action: 'write' }}>
            <MemoizedLazyPage Component={AuditProgramForm} />
          </ProtectedRoute>
        } />
        <Route path="audit-programs/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'program', action: 'write' }}>
            <MemoizedLazyPage Component={AuditProgramForm} />
          </ProtectedRoute>
        } />
        <Route path="audit-programs/schedule" element={
          <ProtectedRoute requiredPermission={{ module: 'program', action: 'read' }}>
            <MemoizedLazyPage Component={AuditScheduleView} />
          </ProtectedRoute>
        } />
        <Route path="audit-programs/criteria" element={
          <ProtectedRoute requiredPermission={{ module: 'program', action: 'read' }}>
            <MemoizedLazyPage Component={AuditCriteriaView} />
          </ProtectedRoute>
        } />
        <Route path="audit-programs/matrix" element={
          <ProtectedRoute requiredPermission={{ module: 'program', action: 'read' }}>
            <MemoizedLazyPage Component={AuditMatrixView} />
          </ProtectedRoute>
        } />
        <Route path="audits" element={
          <ProtectedRoute requiredPermission={{ module: 'audit', action: 'read' }}>
            <MemoizedLazyPage Component={AuditList} />
          </ProtectedRoute>
        } />
        <Route path="audits/new" element={
          <ProtectedRoute requiredPermission={{ module: 'audit', action: 'write' }}>
            <MemoizedLazyPage Component={AuditForm} />
          </ProtectedRoute>
        } />
        <Route path="audits/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'audit', action: 'read' }}>
            <MemoizedLazyPage Component={AuditDetail} />
          </ProtectedRoute>
        } />
        <Route path="audits/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'audit', action: 'write' }}>
            <MemoizedLazyPage Component={AuditForm} />
          </ProtectedRoute>
        } />
        <Route path="audit-planning/:id/plan" element={
          <ProtectedRoute requiredPermission={{ module: 'audit', action: 'read' }}>
            <MemoizedLazyPage Component={AuditPlanView} />
          </ProtectedRoute>
        } />
        <Route path="audit-planning/:id/agenda" element={
          <ProtectedRoute requiredPermission={{ module: 'audit', action: 'read' }}>
            <MemoizedLazyPage Component={AuditAgendaBuilder} />
          </ProtectedRoute>
        } />
        <Route path="audit-planning/:id/opening-meeting" element={
          <ProtectedRoute requiredPermission={{ module: 'audit', action: 'read' }}>
            <MemoizedLazyPage Component={OpeningMeetingTemplate} />
          </ProtectedRoute>
        } />
        <Route path="audit-planning/:id/closing-meeting" element={
          <ProtectedRoute requiredPermission={{ module: 'audit', action: 'read' }}>
            <MemoizedLazyPage Component={ClosingMeetingTemplate} />
          </ProtectedRoute>
        } />
        <Route path="checklists" element={
          <ProtectedRoute requiredPermission={{ module: 'checklist', action: 'read' }}>
            <MemoizedLazyPage Component={ChecklistTemplateList} />
          </ProtectedRoute>
        } />
        <Route path="checklists/new" element={
          <ProtectedRoute requiredPermission={{ module: 'checklist', action: 'write' }}>
            <MemoizedLazyPage Component={ChecklistTemplateBuilder} />
          </ProtectedRoute>
        } />
        <Route path="checklists/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'checklist', action: 'write' }}>
            <MemoizedLazyPage Component={ChecklistTemplateBuilder} />
          </ProtectedRoute>
        } />
        <Route path="checklists/:id/execute" element={
          <ProtectedRoute requiredPermission={{ module: 'checklist', action: 'write' }}>
            <MemoizedLazyPage Component={ChecklistExecution} />
          </ProtectedRoute>
        } />
        <Route path="checklists/:id/responses" element={
          <ProtectedRoute requiredPermission={{ module: 'checklist', action: 'read' }}>
            <MemoizedLazyPage Component={ChecklistResponseView} />
          </ProtectedRoute>
        } />
        <Route path="findings" element={
          <ProtectedRoute requiredPermission={{ module: 'finding', action: 'read' }}>
            <MemoizedLazyPage Component={FindingList} />
          </ProtectedRoute>
        } />
        <Route path="findings/new" element={
          <ProtectedRoute requiredPermission={{ module: 'finding', action: 'write' }}>
            <MemoizedLazyPage Component={FindingForm} />
          </ProtectedRoute>
        } />
        <Route path="findings/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'finding', action: 'read' }}>
            <MemoizedLazyPage Component={FindingDetail} />
          </ProtectedRoute>
        } />
        <Route path="findings/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'finding', action: 'write' }}>
            <MemoizedLazyPage Component={FindingForm} />
          </ProtectedRoute>
        } />
        <Route path="ncrs" element={
          <ProtectedRoute requiredPermission={{ module: 'ncr', action: 'read' }}>
            <MemoizedLazyPage Component={NcrList} />
          </ProtectedRoute>
        } />
        <Route path="ncrs/new" element={
          <ProtectedRoute requiredPermission={{ module: 'ncr', action: 'write' }}>
            <MemoizedLazyPage Component={NcrForm} />
          </ProtectedRoute>
        } />
        <Route path="ncrs/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'ncr', action: 'read' }}>
            <MemoizedLazyPage Component={NcrDetail} />
          </ProtectedRoute>
        } />
        <Route path="ncrs/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'ncr', action: 'write' }}>
            <MemoizedLazyPage Component={NcrForm} />
          </ProtectedRoute>
        } />
        <Route path="capa" element={
          <ProtectedRoute requiredPermission={{ module: 'capa', action: 'read' }}>
            <MemoizedLazyPage Component={CapaList} />
          </ProtectedRoute>
        } />
        <Route path="capa/new" element={
          <ProtectedRoute requiredPermission={{ module: 'capa', action: 'write' }}>
            <MemoizedLazyPage Component={CapaForm} />
          </ProtectedRoute>
        } />
        <Route path="capa/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'capa', action: 'read' }}>
            <MemoizedLazyPage Component={CapaDetail} />
          </ProtectedRoute>
        } />
        <Route path="capa/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'capa', action: 'write' }}>
            <MemoizedLazyPage Component={CapaForm} />
          </ProtectedRoute>
        } />
        <Route path="auditors" element={
          <ProtectedRoute requiredPermission={{ module: 'auditor', action: 'read' }}>
            <MemoizedLazyPage Component={AuditorList} />
          </ProtectedRoute>
        } />
        <Route path="auditors/new" element={
          <ProtectedRoute requiredPermission={{ module: 'auditor', action: 'write' }}>
            <MemoizedLazyPage Component={AuditorForm} />
          </ProtectedRoute>
        } />
        <Route path="auditors/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'auditor', action: 'read' }}>
            <MemoizedLazyPage Component={AuditorDetail} />
          </ProtectedRoute>
        } />
        <Route path="auditors/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'auditor', action: 'write' }}>
            <MemoizedLazyPage Component={AuditorForm} />
          </ProtectedRoute>
        } />
        <Route path="documents" element={
          <ProtectedRoute requiredPermission={{ module: 'document', action: 'read' }}>
            <MemoizedLazyPage Component={DocumentList} />
          </ProtectedRoute>
        } />
        <Route path="documents/new" element={
          <ProtectedRoute requiredPermission={{ module: 'document', action: 'write' }}>
            <MemoizedLazyPage Component={DocumentForm} />
          </ProtectedRoute>
        } />
        <Route path="documents/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'document', action: 'read' }}>
            <MemoizedLazyPage Component={DocumentDetail} />
          </ProtectedRoute>
        } />
        <Route path="documents/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'document', action: 'write' }}>
            <MemoizedLazyPage Component={DocumentForm} />
          </ProtectedRoute>
        } />
        <Route path="documents/:id/versions" element={
          <ProtectedRoute requiredPermission={{ module: 'document', action: 'read' }}>
            <MemoizedLazyPage Component={VersionCompare} />
          </ProtectedRoute>
        } />
        <Route path="documents/registers" element={
          <ProtectedRoute requiredPermission={{ module: 'document', action: 'read' }}>
            <MemoizedLazyPage Component={DocumentRegisters} />
          </ProtectedRoute>
        } />
        <Route path="risks" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'read' }}>
            <MemoizedLazyPage Component={RiskRegister} />
          </ProtectedRoute>
        } />
        <Route path="risks/new" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'write' }}>
            <MemoizedLazyPage Component={RiskForm} />
          </ProtectedRoute>
        } />
        <Route path="risks/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'read' }}>
            <MemoizedLazyPage Component={RiskDetail} />
          </ProtectedRoute>
        } />
        <Route path="risks/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'write' }}>
            <MemoizedLazyPage Component={RiskForm} />
          </ProtectedRoute>
        } />
        <Route path="opportunities" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'read' }}>
            <MemoizedLazyPage Component={OpportunityRegister} />
          </ProtectedRoute>
        } />
        <Route path="compliance-obligations" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'read' }}>
            <MemoizedLazyPage Component={ComplianceObligations} />
          </ProtectedRoute>
        } />
        <Route path="compliance-obligations/new" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'write' }}>
            <MemoizedLazyPage Component={ComplianceObligationForm} />
          </ProtectedRoute>
        } />
        <Route path="compliance-obligations/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'write' }}>
            <MemoizedLazyPage Component={ComplianceObligationForm} />
          </ProtectedRoute>
        } />
        <Route path="risk-matrix" element={
          <ProtectedRoute requiredPermission={{ module: 'risk', action: 'read' }}>
            <MemoizedLazyPage Component={RiskMatrix} />
          </ProtectedRoute>
        } />
        <Route path="management-review" element={
          <ProtectedRoute requiredPermission={{ module: 'management_review', action: 'read' }}>
            <MemoizedLazyPage Component={ReviewList} />
          </ProtectedRoute>
        } />
        <Route path="management-review/new" element={
          <ProtectedRoute requiredPermission={{ module: 'management_review', action: 'write' }}>
            <MemoizedLazyPage Component={ReviewForm} />
          </ProtectedRoute>
        } />
        <Route path="management-review/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'management_review', action: 'read' }}>
            <MemoizedLazyPage Component={ReviewDetail} />
          </ProtectedRoute>
        } />
        <Route path="management-review/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'management_review', action: 'write' }}>
            <MemoizedLazyPage Component={ReviewForm} />
          </ProtectedRoute>
        } />
        <Route path="reports" element={
          <ProtectedRoute requiredPermission={{ module: 'report', action: 'read' }}>
            <MemoizedLazyPage Component={ReportGenerator} />
          </ProtectedRoute>
        } />
        <Route path="reports/preview" element={
          <ProtectedRoute requiredPermission={{ module: 'report', action: 'read' }}>
            <MemoizedLazyPage Component={ReportPreview} />
          </ProtectedRoute>
        } />
        <Route path="reports/builder" element={
          <ProtectedRoute requiredPermission={{ module: 'report', action: 'read' }}>
            <MemoizedLazyPage Component={MyReports} />
          </ProtectedRoute>
        } />
        <Route path="reports/builder/new" element={
          <ProtectedRoute requiredPermission={{ module: 'report', action: 'write' }}>
            <MemoizedLazyPage Component={ReportBuilder} />
          </ProtectedRoute>
        } />
        <Route path="reports/builder/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'report', action: 'write' }}>
            <MemoizedLazyPage Component={ReportBuilder} />
          </ProtectedRoute>
        } />
        <Route path="reports/schedules" element={
          <ProtectedRoute requiredPermission={{ module: 'report', action: 'read' }}>
            <MemoizedLazyPage Component={ScheduledReports} />
          </ProtectedRoute>
        } />
        <Route path="reports/schedules/new" element={
          <ProtectedRoute requiredPermission={{ module: 'report', action: 'write' }}>
            <MemoizedLazyPage Component={ScheduledReports} />
          </ProtectedRoute>
        } />
        <Route path="ai-assistant" element={
          <ProtectedRoute requiredPermission={{ module: 'ai', action: 'write' }}>
            <MemoizedLazyPage Component={AiAssistant} />
          </ProtectedRoute>
        } />
        <Route path="predictive-analytics" element={
          <ProtectedRoute requiredPermission={{ module: 'report', action: 'read' }}>
            <MemoizedLazyPage Component={PredictiveAnalyticsPage} />
          </ProtectedRoute>
        } />
        <Route path="roles" element={
          <ProtectedRoute requiredPermission={{ module: 'role', action: 'read' }}>
            <MemoizedLazyPage Component={RoleList} />
          </ProtectedRoute>
        } />
        <Route path="roles/new" element={
          <ProtectedRoute requiredPermission={{ module: 'role', action: 'write' }}>
            <MemoizedLazyPage Component={RoleForm} />
          </ProtectedRoute>
        } />
        <Route path="roles/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'role', action: 'write' }}>
            <MemoizedLazyPage Component={RoleForm} />
          </ProtectedRoute>
        } />
        <Route path="organizations" element={
          <ProtectedRoute requiredPermission={{ module: 'organization', action: 'read' }}>
            <MemoizedLazyPage Component={OrganizationList} />
          </ProtectedRoute>
        } />
        <Route path="organizations/new" element={
          <ProtectedRoute requiredPermission={{ module: 'organization', action: 'write' }}>
            <MemoizedLazyPage Component={OrganizationForm} />
          </ProtectedRoute>
        } />
        <Route path="organizations/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'organization', action: 'write' }}>
            <MemoizedLazyPage Component={OrganizationForm} />
          </ProtectedRoute>
        } />
        <Route path="departments" element={
          <ProtectedRoute requiredPermission={{ module: 'department', action: 'read' }}>
            <MemoizedLazyPage Component={DepartmentList} />
          </ProtectedRoute>
        } />
        <Route path="departments/new" element={
          <ProtectedRoute requiredPermission={{ module: 'department', action: 'write' }}>
            <MemoizedLazyPage Component={DepartmentForm} />
          </ProtectedRoute>
        } />
        <Route path="departments/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'department', action: 'write' }}>
            <MemoizedLazyPage Component={DepartmentForm} />
          </ProtectedRoute>
        } />
        <Route path="sites" element={
          <ProtectedRoute requiredPermission={{ module: 'site', action: 'read' }}>
            <MemoizedLazyPage Component={SiteList} />
          </ProtectedRoute>
        } />
        <Route path="sites/new" element={
          <ProtectedRoute requiredPermission={{ module: 'site', action: 'write' }}>
            <MemoizedLazyPage Component={SiteForm} />
          </ProtectedRoute>
        } />
        <Route path="sites/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'site', action: 'write' }}>
            <MemoizedLazyPage Component={SiteForm} />
          </ProtectedRoute>
        } />
        <Route path="iso-standards" element={
          <ProtectedRoute requiredPermission={{ module: 'iso_standard', action: 'read' }}>
            <MemoizedLazyPage Component={IsoStandardList} />
          </ProtectedRoute>
        } />
        <Route path="iso-standards/new" element={
          <ProtectedRoute requiredPermission={{ module: 'iso_standard', action: 'write' }}>
            <MemoizedLazyPage Component={IsoStandardForm} />
          </ProtectedRoute>
        } />
        <Route path="iso-standards/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'iso_standard', action: 'write' }}>
            <MemoizedLazyPage Component={IsoStandardForm} />
          </ProtectedRoute>
        } />
        <Route path="iso-standards/clauses" element={
          <ProtectedRoute requiredPermission={{ module: 'iso_standard', action: 'read' }}>
            <MemoizedLazyPage Component={ClauseList} />
          </ProtectedRoute>
        } />
        <Route path="clauses" element={
          <ProtectedRoute requiredPermission={{ module: 'clause', action: 'read' }}>
            <MemoizedLazyPage Component={ClausesPage} />
          </ProtectedRoute>
        } />
        <Route path="projects" element={
          <ProtectedRoute requiredPermission={{ module: 'project', action: 'read' }}>
            <MemoizedLazyPage Component={ProjectList} />
          </ProtectedRoute>
        } />
        <Route path="projects/new" element={
          <ProtectedRoute requiredPermission={{ module: 'project', action: 'write' }}>
            <MemoizedLazyPage Component={ProjectForm} />
          </ProtectedRoute>
        } />
        <Route path="projects/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'project', action: 'write' }}>
            <MemoizedLazyPage Component={ProjectForm} />
          </ProtectedRoute>
        } />
        <Route path="users" element={
          <ProtectedRoute requiredPermission={{ module: 'user', action: 'read' }}>
            <MemoizedLazyPage Component={UserList} />
          </ProtectedRoute>
        } />
        <Route path="users/new" element={
          <ProtectedRoute requiredPermission={{ module: 'user', action: 'write' }}>
            <MemoizedLazyPage Component={UserForm} />
          </ProtectedRoute>
        } />
        <Route path="users/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'user', action: 'write' }}>
            <MemoizedLazyPage Component={UserForm} />
          </ProtectedRoute>
        } />
        <Route path="users/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'user', action: 'read' }}>
            <MemoizedLazyPage Component={UserDetail} />
          </ProtectedRoute>
        } />
        <Route path="settings" element={
          <ProtectedRoute requiredPermission={{ module: 'settings', action: 'read' }}>
            <MemoizedLazyPage Component={SettingsPage} />
          </ProtectedRoute>
        } />
        <Route path="admin/backup" element={
          <ProtectedRoute requiredPermission={{ module: 'backup', action: 'read' }}>
            <MemoizedLazyPage Component={AdminBackupPage} />
          </ProtectedRoute>
        } />
        <Route path="profile" element={<MemoizedLazyPage Component={ProfilePage} />} />
        <Route path="workflows" element={
          <ProtectedRoute requiredPermission={{ module: 'workflow', action: 'read' }}>
            <MemoizedLazyPage Component={WorkflowList} />
          </ProtectedRoute>
        } />
        <Route path="workflows/new" element={
          <ProtectedRoute requiredPermission={{ module: 'workflow', action: 'write' }}>
            <MemoizedLazyPage Component={WorkflowDesigner} />
          </ProtectedRoute>
        } />
        <Route path="workflows/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'workflow', action: 'read' }}>
            <MemoizedLazyPage Component={WorkflowInstanceView} />
          </ProtectedRoute>
        } />
        <Route path="workflows/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'workflow', action: 'write' }}>
            <MemoizedLazyPage Component={WorkflowDesigner} />
          </ProtectedRoute>
        } />
        <Route path="approval-matrices" element={
          <ProtectedRoute requiredPermission={{ module: 'workflow', action: 'read' }}>
            <MemoizedLazyPage Component={ApprovalMatrixList} />
          </ProtectedRoute>
        } />
        <Route path="approval-matrices/new" element={
          <ProtectedRoute requiredPermission={{ module: 'workflow', action: 'write' }}>
            <MemoizedLazyPage Component={ApprovalMatrixForm} />
          </ProtectedRoute>
        } />
        <Route path="approval-matrices/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'workflow', action: 'read' }}>
            <MemoizedLazyPage Component={ApprovalMatrixForm} />
          </ProtectedRoute>
        } />
        <Route path="approval-matrices/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'workflow', action: 'write' }}>
            <MemoizedLazyPage Component={ApprovalMatrixForm} />
          </ProtectedRoute>
        } />
        <Route path="knowledge" element={
          <ProtectedRoute requiredPermission={{ module: 'knowledge', action: 'read' }}>
            <MemoizedLazyPage Component={KnowledgeList} />
          </ProtectedRoute>
        } />
        <Route path="knowledge/new" element={
          <ProtectedRoute requiredPermission={{ module: 'knowledge', action: 'write' }}>
            <MemoizedLazyPage Component={KnowledgeForm} />
          </ProtectedRoute>
        } />
        <Route path="knowledge/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'knowledge', action: 'read' }}>
            <MemoizedLazyPage Component={KnowledgeDetail} />
          </ProtectedRoute>
        } />
        <Route path="knowledge/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'knowledge', action: 'write' }}>
            <MemoizedLazyPage Component={KnowledgeForm} />
          </ProtectedRoute>
        } />
        <Route path="search" element={<MemoizedLazyPage Component={SearchPage} />} />
        <Route path="certificates" element={
          <ProtectedRoute requiredPermission={{ module: 'certificate', action: 'read' }}>
            <MemoizedLazyPage Component={CertificateList} />
          </ProtectedRoute>
        } />
        <Route path="certificates/new" element={
          <ProtectedRoute requiredPermission={{ module: 'certificate', action: 'write' }}>
            <MemoizedLazyPage Component={CertificateForm} />
          </ProtectedRoute>
        } />
        <Route path="certificates/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'certificate', action: 'write' }}>
            <MemoizedLazyPage Component={CertificateForm} />
          </ProtectedRoute>
        } />
        <Route path="suppliers" element={
          <ProtectedRoute requiredPermission={{ module: 'supplier', action: 'read' }}>
            <MemoizedLazyPage Component={SupplierList} />
          </ProtectedRoute>
        } />
        <Route path="suppliers/new" element={
          <ProtectedRoute requiredPermission={{ module: 'supplier', action: 'write' }}>
            <MemoizedLazyPage Component={SupplierForm} />
          </ProtectedRoute>
        } />
        <Route path="suppliers/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'supplier', action: 'read' }}>
            <MemoizedLazyPage Component={SupplierDetail} />
          </ProtectedRoute>
        } />
        <Route path="suppliers/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'supplier', action: 'write' }}>
            <MemoizedLazyPage Component={SupplierForm} />
          </ProtectedRoute>
        } />
        <Route path="customer-satisfaction" element={
          <ProtectedRoute requiredPermission={{ module: 'customer_satisfaction', action: 'read' }}>
            <MemoizedLazyPage Component={SurveyList} />
          </ProtectedRoute>
        } />
        <Route path="customer-satisfaction/new" element={
          <ProtectedRoute requiredPermission={{ module: 'customer_satisfaction', action: 'write' }}>
            <MemoizedLazyPage Component={SurveyForm} />
          </ProtectedRoute>
        } />
        <Route path="customer-satisfaction/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'customer_satisfaction', action: 'read' }}>
            <MemoizedLazyPage Component={SurveyDetail} />
          </ProtectedRoute>
        } />
        <Route path="customer-satisfaction/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'customer_satisfaction', action: 'write' }}>
            <MemoizedLazyPage Component={SurveyForm} />
          </ProtectedRoute>
        } />
        <Route path="asset-management" element={
          <ProtectedRoute requiredPermission={{ module: 'asset', action: 'read' }}>
            <MemoizedLazyPage Component={AssetList} />
          </ProtectedRoute>
        } />
        <Route path="asset-management/new" element={
          <ProtectedRoute requiredPermission={{ module: 'asset', action: 'write' }}>
            <MemoizedLazyPage Component={AssetForm} />
          </ProtectedRoute>
        } />
        <Route path="asset-management/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'asset', action: 'read' }}>
            <MemoizedLazyPage Component={AssetDetail} />
          </ProtectedRoute>
        } />
        <Route path="asset-management/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'asset', action: 'write' }}>
            <MemoizedLazyPage Component={AssetForm} />
          </ProtectedRoute>
        } />
        <Route path="meetings" element={
          <ProtectedRoute requiredPermission={{ module: 'meeting', action: 'read' }}>
            <MemoizedLazyPage Component={MeetingList} />
          </ProtectedRoute>
        } />
        <Route path="meetings/calendar" element={
          <ProtectedRoute requiredPermission={{ module: 'meeting', action: 'read' }}>
            <MemoizedLazyPage Component={MeetingCalendarView} />
          </ProtectedRoute>
        } />
        <Route path="meetings/new" element={
          <ProtectedRoute requiredPermission={{ module: 'meeting', action: 'write' }}>
            <MemoizedLazyPage Component={MeetingForm} />
          </ProtectedRoute>
        } />
        <Route path="meetings/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'meeting', action: 'read' }}>
            <MemoizedLazyPage Component={MeetingDetail} />
          </ProtectedRoute>
        } />
        <Route path="meetings/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'meeting', action: 'write' }}>
            <MemoizedLazyPage Component={MeetingForm} />
          </ProtectedRoute>
        } />
        <Route path="suggestions" element={
          <ProtectedRoute requiredPermission={{ module: 'suggestion', action: 'read' }}>
            <MemoizedLazyPage Component={SuggestionList} />
          </ProtectedRoute>
        } />
        <Route path="suggestions/new" element={
          <ProtectedRoute requiredPermission={{ module: 'suggestion', action: 'write' }}>
            <MemoizedLazyPage Component={SuggestionForm} />
          </ProtectedRoute>
        } />
        <Route path="suggestions/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'suggestion', action: 'read' }}>
            <MemoizedLazyPage Component={SuggestionDetail} />
          </ProtectedRoute>
        } />
        <Route path="suggestions/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'suggestion', action: 'write' }}>
            <MemoizedLazyPage Component={SuggestionForm} />
          </ProtectedRoute>
        } />
        <Route path="training" element={
          <ProtectedRoute requiredPermission={{ module: 'training', action: 'read' }}>
            <MemoizedLazyPage Component={TrainingPlanList} />
          </ProtectedRoute>
        } />
        <Route path="training/new" element={
          <ProtectedRoute requiredPermission={{ module: 'training', action: 'write' }}>
            <MemoizedLazyPage Component={TrainingPlanForm} />
          </ProtectedRoute>
        } />
        <Route path="training/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'training', action: 'read' }}>
            <MemoizedLazyPage Component={TrainingPlanDetail} />
          </ProtectedRoute>
        } />
        <Route path="training/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'training', action: 'write' }}>
            <MemoizedLazyPage Component={TrainingPlanForm} />
          </ProtectedRoute>
        } />
        <Route path="ohs/hazards" element={
          <ProtectedRoute requiredPermission={{ module: 'ohs', action: 'read' }}>
            <MemoizedLazyPage Component={OhsHazardList} />
          </ProtectedRoute>
        } />
        <Route path="ohs/hazards/new" element={
          <ProtectedRoute requiredPermission={{ module: 'ohs', action: 'write' }}>
            <MemoizedLazyPage Component={OhsHazardForm} />
          </ProtectedRoute>
        } />
        <Route path="ohs/hazards/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'ohs', action: 'read' }}>
            <MemoizedLazyPage Component={OhsHazardDetail} />
          </ProtectedRoute>
        } />
        <Route path="ohs/hazards/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'ohs', action: 'write' }}>
            <MemoizedLazyPage Component={OhsHazardForm} />
          </ProtectedRoute>
        } />
        <Route path="ohs/incidents" element={
          <ProtectedRoute requiredPermission={{ module: 'ohs', action: 'read' }}>
            <MemoizedLazyPage Component={OhsIncidentList} />
          </ProtectedRoute>
        } />
        <Route path="ohs/incidents/new" element={
          <ProtectedRoute requiredPermission={{ module: 'ohs', action: 'write' }}>
            <MemoizedLazyPage Component={OhsIncidentForm} />
          </ProtectedRoute>
        } />
        <Route path="ohs/incidents/:id" element={
          <ProtectedRoute requiredPermission={{ module: 'ohs', action: 'read' }}>
            <MemoizedLazyPage Component={OhsIncidentDetail} />
          </ProtectedRoute>
        } />
        <Route path="ohs/incidents/:id/edit" element={
          <ProtectedRoute requiredPermission={{ module: 'ohs', action: 'write' }}>
            <MemoizedLazyPage Component={OhsIncidentForm} />
          </ProtectedRoute>
        } />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
    </ErrorBoundary>
  );
}
