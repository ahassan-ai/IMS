import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { useUIStore } from '@/stores/uiStore';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import ProtectedRoute from '@/features/auth/ProtectedRoute';
import LoginPage from '@/features/auth/LoginPage';
import RegisterPage from '@/features/auth/RegisterPage';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const AuditProgramList = lazy(() => import('@/features/audit-program/AuditProgramList'));
const AuditProgramForm = lazy(() => import('@/features/audit-program/AuditProgramForm'));
const AuditScheduleView = lazy(() => import('@/features/audit-program/AuditScheduleView'));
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
const RoleList = lazy(() => import('@/features/role-management/RoleList'));
const RoleForm = lazy(() => import('@/features/role-management/RoleForm'));
const UserList = lazy(() => import('@/features/user-management/UserList'));
const UserForm = lazy(() => import('@/features/user-management/UserForm'));
const UserDetail = lazy(() => import('@/features/user-management/UserDetail'));
const DepartmentList = lazy(() => import('@/features/department-management/DepartmentList'));
const DepartmentForm = lazy(() => import('@/features/department-management/DepartmentForm'));
const SiteList = lazy(() => import('@/features/site-management/SiteList'));
const SiteForm = lazy(() => import('@/features/site-management/SiteForm'));
const IsoStandardList = lazy(() => import('@/features/iso-standards/IsoStandardList'));
const IsoStandardForm = lazy(() => import('@/features/iso-standards/IsoStandardForm'));
const ClauseList = lazy(() => import('@/features/iso-standards/ClauseList'));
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

function LazyPage({ Component }: { Component: React.LazyExoticComponent<React.ComponentType> }) {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen />}>
      <Component />
    </Suspense>
  );
}

export default function App() {
  const { i18n } = useTranslation();
  const { direction, setDirection } = useUIStore();

  useEffect(() => {
    const dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
    setDirection(dir);
  }, [i18n.language, setDirection]);

  return (
    <ErrorBoundary>
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<LazyPage Component={DashboardPage} />} />
        <Route path="audit-programs" element={<LazyPage Component={AuditProgramList} />} />
        <Route path="audit-programs/new" element={<LazyPage Component={AuditProgramForm} />} />
        <Route path="audit-programs/:id/edit" element={<LazyPage Component={AuditProgramForm} />} />
        <Route path="audit-programs/schedule" element={<LazyPage Component={AuditScheduleView} />} />
        <Route path="audit-programs/matrix" element={<LazyPage Component={AuditMatrixView} />} />
        <Route path="audits" element={<LazyPage Component={AuditList} />} />
        <Route path="audits/new" element={<LazyPage Component={AuditForm} />} />
        <Route path="audits/:id" element={<LazyPage Component={AuditDetail} />} />
        <Route path="audits/:id/edit" element={<LazyPage Component={AuditForm} />} />
        <Route path="audit-planning/:id/plan" element={<LazyPage Component={AuditPlanView} />} />
        <Route path="audit-planning/:id/agenda" element={<LazyPage Component={AuditAgendaBuilder} />} />
        <Route path="audit-planning/:id/opening-meeting" element={<LazyPage Component={OpeningMeetingTemplate} />} />
        <Route path="audit-planning/:id/closing-meeting" element={<LazyPage Component={ClosingMeetingTemplate} />} />
        <Route path="checklists" element={<LazyPage Component={ChecklistTemplateList} />} />
        <Route path="checklists/new" element={<LazyPage Component={ChecklistTemplateBuilder} />} />
        <Route path="checklists/:id/edit" element={<LazyPage Component={ChecklistTemplateBuilder} />} />
        <Route path="checklists/:id/execute" element={<LazyPage Component={ChecklistExecution} />} />
        <Route path="checklists/:id/responses" element={<LazyPage Component={ChecklistResponseView} />} />
        <Route path="findings" element={<LazyPage Component={FindingList} />} />
        <Route path="findings/new" element={<LazyPage Component={FindingForm} />} />
        <Route path="findings/:id" element={<LazyPage Component={FindingDetail} />} />
        <Route path="findings/:id/edit" element={<LazyPage Component={FindingForm} />} />
        <Route path="ncrs" element={<LazyPage Component={NcrList} />} />
        <Route path="ncrs/new" element={<LazyPage Component={NcrForm} />} />
        <Route path="ncrs/:id" element={<LazyPage Component={NcrDetail} />} />
        <Route path="ncrs/:id/edit" element={<LazyPage Component={NcrForm} />} />
        <Route path="capa" element={<LazyPage Component={CapaList} />} />
        <Route path="capa/new" element={<LazyPage Component={CapaForm} />} />
        <Route path="capa/:id" element={<LazyPage Component={CapaDetail} />} />
        <Route path="capa/:id/edit" element={<LazyPage Component={CapaForm} />} />
        <Route path="auditors" element={<LazyPage Component={AuditorList} />} />
        <Route path="auditors/new" element={<LazyPage Component={AuditorForm} />} />
        <Route path="auditors/:id" element={<LazyPage Component={AuditorDetail} />} />
        <Route path="auditors/:id/edit" element={<LazyPage Component={AuditorForm} />} />
        <Route path="documents" element={<LazyPage Component={DocumentList} />} />
        <Route path="documents/new" element={<LazyPage Component={DocumentForm} />} />
        <Route path="documents/:id" element={<LazyPage Component={DocumentDetail} />} />
        <Route path="documents/:id/edit" element={<LazyPage Component={DocumentForm} />} />
        <Route path="documents/:id/versions" element={<LazyPage Component={VersionCompare} />} />
        <Route path="documents/registers" element={<LazyPage Component={DocumentRegisters} />} />
        <Route path="risks" element={<LazyPage Component={RiskRegister} />} />
        <Route path="risks/new" element={<LazyPage Component={RiskForm} />} />
        <Route path="risks/:id" element={<LazyPage Component={RiskDetail} />} />
        <Route path="risks/:id/edit" element={<LazyPage Component={RiskForm} />} />
        <Route path="opportunities" element={<LazyPage Component={OpportunityRegister} />} />
        <Route path="compliance-obligations" element={<LazyPage Component={ComplianceObligations} />} />
        <Route path="risk-matrix" element={<LazyPage Component={RiskMatrix} />} />
        <Route path="management-review" element={<LazyPage Component={ReviewList} />} />
        <Route path="management-review/new" element={<LazyPage Component={ReviewForm} />} />
        <Route path="management-review/:id" element={<LazyPage Component={ReviewDetail} />} />
        <Route path="management-review/:id/edit" element={<LazyPage Component={ReviewForm} />} />
        <Route path="reports" element={<LazyPage Component={ReportGenerator} />} />
        <Route path="reports/preview" element={<LazyPage Component={ReportPreview} />} />
        <Route path="reports/builder" element={<LazyPage Component={MyReports} />} />
        <Route path="reports/builder/new" element={<LazyPage Component={ReportBuilder} />} />
        <Route path="reports/builder/:id/edit" element={<LazyPage Component={ReportBuilder} />} />
        <Route path="reports/schedules" element={<LazyPage Component={ScheduledReports} />} />
        <Route path="reports/schedules/new" element={<LazyPage Component={ScheduledReports} />} />
        <Route path="ai-assistant" element={<LazyPage Component={AiAssistant} />} />
        <Route path="roles" element={<LazyPage Component={RoleList} />} />
        <Route path="roles/new" element={<LazyPage Component={RoleForm} />} />
        <Route path="roles/:id/edit" element={<LazyPage Component={RoleForm} />} />
        <Route path="departments" element={<LazyPage Component={DepartmentList} />} />
        <Route path="departments/new" element={<LazyPage Component={DepartmentForm} />} />
        <Route path="departments/:id/edit" element={<LazyPage Component={DepartmentForm} />} />
        <Route path="sites" element={<LazyPage Component={SiteList} />} />
        <Route path="sites/new" element={<LazyPage Component={SiteForm} />} />
        <Route path="sites/:id/edit" element={<LazyPage Component={SiteForm} />} />
        <Route path="iso-standards" element={<LazyPage Component={IsoStandardList} />} />
        <Route path="iso-standards/new" element={<LazyPage Component={IsoStandardForm} />} />
        <Route path="iso-standards/:id/edit" element={<LazyPage Component={IsoStandardForm} />} />
        <Route path="iso-standards/clauses" element={<LazyPage Component={ClauseList} />} />
        <Route path="projects" element={<LazyPage Component={ProjectList} />} />
        <Route path="projects/new" element={<LazyPage Component={ProjectForm} />} />
        <Route path="projects/:id/edit" element={<LazyPage Component={ProjectForm} />} />
        <Route path="users" element={<LazyPage Component={UserList} />} />
        <Route path="users/new" element={<LazyPage Component={UserForm} />} />
        <Route path="users/:id/edit" element={<LazyPage Component={UserForm} />} />
        <Route path="users/:id" element={<LazyPage Component={UserDetail} />} />
        <Route path="settings" element={<LazyPage Component={SettingsPage} />} />
        <Route path="profile" element={<LazyPage Component={ProfilePage} />} />
        <Route path="workflows" element={<LazyPage Component={WorkflowList} />} />
        <Route path="workflows/new" element={<LazyPage Component={WorkflowDesigner} />} />
        <Route path="workflows/:id" element={<LazyPage Component={WorkflowInstanceView} />} />
        <Route path="workflows/:id/edit" element={<LazyPage Component={WorkflowDesigner} />} />
        <Route path="approval-matrices" element={<LazyPage Component={ApprovalMatrixList} />} />
        <Route path="approval-matrices/new" element={<LazyPage Component={ApprovalMatrixForm} />} />
        <Route path="approval-matrices/:id" element={<LazyPage Component={ApprovalMatrixForm} />} />
        <Route path="approval-matrices/:id/edit" element={<LazyPage Component={ApprovalMatrixForm} />} />
        <Route path="knowledge" element={<LazyPage Component={KnowledgeList} />} />
        <Route path="knowledge/new" element={<LazyPage Component={KnowledgeForm} />} />
        <Route path="knowledge/:id" element={<LazyPage Component={KnowledgeDetail} />} />
        <Route path="knowledge/:id/edit" element={<LazyPage Component={KnowledgeForm} />} />
        <Route path="search" element={<LazyPage Component={SearchPage} />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
    </ErrorBoundary>
  );
}
