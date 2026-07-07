import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus, Trash2, Save, ArrowDown, Settings, Users,
  GitBranch, CheckCircle, XCircle, User, Shield, ArrowRight, BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import { approvalMatrixService } from '@/services/approval-matrix.service';
import type { ApprovalMatrix, ApprovalMatrixLevel, ApprovalMatrixApprover, ApprovalMatrixRule } from '@/types';
import toast from 'react-hot-toast';

const CONDITION_OPERATORS = [
  { value: 'equals', label: 'Equals' },
  { value: 'not_equals', label: 'Not Equals' },
  { value: 'greater_than', label: 'Greater Than' },
  { value: 'less_than', label: 'Less Than' },
  { value: 'contains', label: 'Contains' },
  { value: 'in', label: 'In (comma-separated)' },
];

const APPROVAL_TYPES = [
  { value: 'sequential', label: 'Sequential - All approvers in order' },
  { value: 'parallel', label: 'Parallel - All approvers simultaneously' },
  { value: 'any', label: 'Any - First approver to act decides' },
];

export default function ApprovalMatrixForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isNew = !id || id === 'new';

  const [matrix, setMatrix] = useState<Partial<ApprovalMatrix>>({
    name: '',
    entityType: 'document',
    description: '',
    config: {},
  });
  const [levels, setLevels] = useState<ApprovalMatrixLevel[]>([]);
  const [rules, setRules] = useState<ApprovalMatrixRule[]>([]);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [showApproverModal, setShowApproverModal] = useState(false);
  const [editingLevel, setEditingLevel] = useState<ApprovalMatrixLevel | null>(null);
  const [editingRule, setEditingRule] = useState<ApprovalMatrixRule | null>(null);
  const [editingApproverLevel, setEditingApproverLevel] = useState<string | null>(null);
  const [nextStatus, setNextStatus] = useState('');

  const [levelForm, setLevelForm] = useState<ApprovalMatrixLevel & { approvers: ApprovalMatrixApprover[] }>({
    id: '', approvalMatrixId: '', level: 1, name: '', approvalType: 'sequential', config: {}, approvers: [],
  });
  const [ruleForm, setRuleForm] = useState<ApprovalMatrixRule>({
    id: '', approvalMatrixId: '', field: '', operator: 'equals', value: '', priority: 0,
  });
  const [approverForm, setApproverForm] = useState<ApprovalMatrixApprover>({
    id: '', approvalMatrixLevelId: '', approverType: 'role', approverId: '', order: 0,
  });

  const { data: existingMatrix, isLoading } = useQuery({
    queryKey: ['approval-matrix', id],
    queryFn: () => approvalMatrixService.getById(id!),
    enabled: !isNew && !!id,
  });

  useEffect(() => {
    if (existingMatrix) {
      setMatrix({
        id: existingMatrix.id,
        name: existingMatrix.name,
        entityType: existingMatrix.entityType,
        description: existingMatrix.description,
        config: existingMatrix.config,
        status: existingMatrix.status,
      });
      setLevels(existingMatrix.levels || []);
      setRules(existingMatrix.rules || []);
    }
  }, [existingMatrix]);

  const createMutation = useMutation({
    mutationFn: () => approvalMatrixService.create({
      name: matrix.name,
      entityType: matrix.entityType,
      description: matrix.description,
      config: matrix.config,
    }),
    onSuccess: (data) => {
      toast.success(t('common.success'));
      if (isNew) navigate(`/approval-matrices/${data.id}/edit`, { replace: true });
      setMatrix((prev) => ({ ...prev, id: data.id }));
    },
    onError: () => toast.error(t('common.error')),
  });

  const updateMutation = useMutation({
    mutationFn: () => approvalMatrixService.update(id!, {
      name: matrix.name,
      entityType: matrix.entityType,
      description: matrix.description,
      config: matrix.config,
    }),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['approval-matrix', id] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => approvalMatrixService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['approval-matrix', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !id) return;
    statusMutation.mutate(nextStatus);
  };

  const save = () => {
    if (isNew || !id) {
      createMutation.mutate();
    } else {
      updateMutation.mutate();
    }
  };

  const addLevel = () => {
    const newLevel: ApprovalMatrixLevel = {
      id: `new_${Date.now()}`,
      approvalMatrixId: matrix.id || '',
      level: levelForm.level || levels.length + 1,
      name: levelForm.name || `Level ${levels.length + 1}`,
      approvalType: levelForm.approvalType || 'sequential',
      config: levelForm.config || {},
      approvers: levelForm.approvers || [],
    };
    setLevels((prev) => [...prev, newLevel].sort((a, b) => (a.level ?? 0) - (b.level ?? 0)));
    setShowLevelModal(false);
    setLevelForm({ level: levels.length + 2, name: '', approvalType: 'sequential', config: {}, approvers: [] });
  };

  const removeLevel = (levelId: string) => {
    setLevels((prev) => prev.filter((l) => l.id !== levelId));
  };

  const addRule = () => {
    const newRule: ApprovalMatrixRule = {
      id: `new_${Date.now()}`,
      approvalMatrixId: matrix.id || '',
      field: ruleForm.field || '',
      operator: ruleForm.operator || 'equals',
      value: ruleForm.value || '',
      priority: ruleForm.priority || 0,
    };
    setRules((prev) => [...prev, newRule].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0)));
    setShowRuleModal(false);
    setRuleForm({ field: '', operator: 'equals', value: '', priority: rules.length });
  };

  const removeRule = (ruleId: string) => {
    setRules((prev) => prev.filter((r) => r.id !== ruleId));
  };

  const addApprover = () => {
    if (!editingApproverLevel) return;
    const newApprover: ApprovalMatrixApprover = {
      id: `new_${Date.now()}`,
      approvalMatrixLevelId: editingApproverLevel,
      approverType: approverForm.approverType || 'role',
      approverId: approverForm.approverId || '',
      order: approverForm.order || 0,
    };
    setLevels((prev) =>
      prev.map((l) =>
        l.id === editingApproverLevel
          ? { ...l, approvers: [...(l.approvers || []), newApprover] }
          : l
      )
    );
    setShowApproverModal(false);
    setApproverForm({ approverType: 'role', approverId: '', order: 0 });
  };

  const removeApprover = (levelId: string, approverId: string) => {
    setLevels((prev) =>
      prev.map((l) =>
        l.id === levelId
          ? { ...l, approvers: (l.approvers || []).filter((a) => a.id !== approverId) }
          : l
      )
    );
  };

  if (isLoading) return <div className="p-8 text-center">{t('common.loading')}</div>;

  const approvalMatrixStatuses = [
    { key: 'draft', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/approval-matrices')} icon={<ArrowRight className="h-4 w-4 rotate-180" />} />
          <h1 className="text-2xl font-bold">
            {isNew ? t('approvalMatrix.newMatrix') : matrix.name}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              {t('common.settings')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="matrixName" className="block text-sm font-medium mb-1">{t('common.name')}</label>
                <input
                  id="matrixName"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={matrix.name}
                  onChange={(e) => setMatrix((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="matrixEntityType" className="block text-sm font-medium mb-1">{t('approvalMatrix.entityType')}</label>
                <select
                  id="matrixEntityType"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={matrix.entityType}
                  onChange={(e) => setMatrix((prev) => ({ ...prev, entityType: e.target.value }))}
                >
                  <option value="document">Document</option>
                  <option value="ncr">NCR</option>
                  <option value="capa">CAPA</option>
                  <option value="audit">Audit</option>
                  <option value="finding">Finding</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label htmlFor="matrixDescription" className="block text-sm font-medium mb-1">{t('common.description')}</label>
                <textarea
                  id="matrixDescription"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  rows={2}
                  value={matrix.description || ''}
                  onChange={(e) => setMatrix((prev) => ({ ...prev, description: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* Approval Levels */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Users className="w-5 h-5" />
                {t('approvalMatrix.approvalLevels')}
              </h2>
              <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowLevelModal(true)}>
                {t('approvalMatrix.addLevel')}
              </Button>
            </div>

            {levels.length === 0 && (
              <p className="text-gray-500 text-sm py-4 text-center">{t('common.noData')}</p>
            )}

            <div className="space-y-3">
              {levels.map((level, idx) => (
                <div key={level.id} className="border rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
                        {level.level}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{level.name}</div>
                        <div className="text-xs text-gray-500 capitalize">{level.approvalType}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={<Plus className="w-3 h-3" />}
                        onClick={() => {
                          setEditingApproverLevel(level.id!);
                          setShowApproverModal(true);
                        }}
                      >
                        {t('approvalMatrix.addApprover')}
                      </Button>
                      <button
                        className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                        onClick={() => removeLevel(level.id!)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="px-4 py-2 space-y-1">
                    {(level.approvers || []).length === 0 && (
                      <p className="text-xs text-gray-400 py-1">{t('approvalMatrix.noApprovers')}</p>
                    )}
                    {(level.approvers || []).map((approver) => (
                      <div key={approver.id} className="flex items-center justify-between py-1.5 px-3 rounded bg-gray-50">
                        <div className="flex items-center gap-2 text-sm">
                          {approver.approverType === 'role' ? (
                            <Shield className="w-3.5 h-3.5 text-purple-500" />
                          ) : (
                            <User className="w-3.5 h-3.5 text-blue-500" />
                          )}
                          <span className="font-medium">{approver.approverId}</span>
                          <span className="text-xs text-gray-400">
                            ({approver.approverType}, order: {approver.order})
                          </span>
                        </div>
                        <button
                          className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                          onClick={() => removeApprover(level.id!, approver.id!)}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {levels.length > 1 && (
              <div className="flex justify-center py-2">
                <ArrowDown className="w-5 h-5 text-gray-300" />
              </div>
            )}
          </div>

          {/* Conditional Rules */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <GitBranch className="w-5 h-5" />
                {t('approvalMatrix.conditionalRules')}
              </h2>
              <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowRuleModal(true)}>
                {t('approvalMatrix.addRule')}
              </Button>
            </div>

            {rules.length === 0 && (
              <p className="text-gray-500 text-sm py-4 text-center">{t('approvalMatrix.noRules')}</p>
            )}

            <div className="space-y-2">
              {rules.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between px-4 py-2 rounded-lg bg-gray-50 border">
                  <div className="flex items-center gap-2 text-sm">
                    <GitBranch className="w-4 h-4 text-purple-500" />
                    <span className="font-medium">{rule.field}</span>
                    <span className="text-gray-400">{rule.operator}</span>
                    <span className="font-mono text-blue-600">{rule.value}</span>
                    <span className="text-xs text-gray-400">(priority: {rule.priority})</span>
                  </div>
                  <button
                    className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                    onClick={() => removeRule(rule.id!)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {rules.length > 0 && (
              <p className="text-xs text-gray-400 mt-3">
                {t('approvalMatrix.rulesDescription')}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="bg-white rounded-xl shadow-sm border p-5 sticky top-4 space-y-4">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
              {t('auditManagement.workflowActions')}
            </h3>

            <div className="flex flex-col gap-2">
              <Button
                className="w-full justify-center"
                icon={createMutation.isPending || updateMutation.isPending ? null : <Save className="w-4 h-4" />}
                onClick={save}
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {t('common.save')}
              </Button>
            </div>

            {!isNew && (
              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  {t('auditManagement.advanceStatus')}
                </p>
                <div className="mb-2 flex items-center gap-2">
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                  >
                    <option value="">{t('auditManagement.selectNextStatus')}</option>
                    <option value="draft">{t('approvalMatrix.status.draft')}</option>
                    <option value="active">{t('approvalMatrix.status.active')}</option>
                  </select>
                </div>
                <Button
                  variant="secondary"
                  className="w-full justify-center text-xs"
                  icon={statusMutation.isPending ? null : <ArrowRight className="h-3.5 w-3.5" />}
                  onClick={handleAdvanceStatus}
                  disabled={!nextStatus || statusMutation.isPending}
                >
                  {t('auditManagement.advanceStatus')}
                </Button>
              </div>
            )}

            <div className="border-t dark:border-gray-700 pt-4">
              <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                {t('auditManagement.statusFlow')}
              </p>
              <div className="flex flex-col gap-[3px] text-xs text-gray-400">
                {approvalMatrixStatuses.map((s, i) => (
                  <div key={s.key}>
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                        {t(`approvalMatrix.status.${s.key}`)}
                      </span>
                      <StatusInfoPopover status={s.key} type="approval_matrix" />
                    </div>
                    {i < approvalMatrixStatuses.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t dark:border-gray-700 pt-4">
              <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                {t('auditManagement.referenceData')}
              </p>
              <div className="space-y-1.5">
                {approvalMatrixStatuses.map((s) => {
                  const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                  const action = t(`approvalMatrix.referenceData.${camel}.action`, { defaultValue: '' });
                  const responsible = t(`approvalMatrix.referenceData.${camel}.responsible`, { defaultValue: '' });
                  if (!action && !responsible) return null;
                  return (
                    <div key={s.key} className="flex items-start gap-2 text-xs">
                      <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                      <div className="flex-1 min-w-0">
                        <span className="font-medium text-gray-700 dark:text-gray-300">{t(`approvalMatrix.status.${s.key}`)}</span>
                        {action && <p className="text-gray-500 dark:text-gray-400 leading-relaxed mt-0.5">{action}</p>}
                        {responsible && (
                          <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">
                            {t('auditManagement.responsible')}: {responsible}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Level Modal */}
      <Modal isOpen={showLevelModal} onClose={() => setShowLevelModal(false)} title={t('approvalMatrix.addLevel')}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="levelNumber" className="block text-sm font-medium mb-1">{t('approvalMatrix.levelNumber')}</label>
              <input
                id="levelNumber"
                type="number"
                min={1}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={levelForm.level || levels.length + 1}
                onChange={(e) => setLevelForm((prev) => ({ ...prev, level: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <div>
              <label htmlFor="levelName" className="block text-sm font-medium mb-1">{t('common.name')}</label>
              <input
                id="levelName"
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={levelForm.name}
                onChange={(e) => setLevelForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label htmlFor="approvalType" className="block text-sm font-medium mb-1">{t('approvalMatrix.approvalType')}</label>
            <select
              id="approvalType"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={levelForm.approvalType}
               onChange={(e) => setLevelForm((prev) => ({ ...prev, approvalType: e.target.value } as ApprovalMatrixLevel & { approvers: ApprovalMatrixApprover[] }))}
            >
              {APPROVAL_TYPES.map((at) => (
                <option key={at.value} value={at.value}>{at.label}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowLevelModal(false)}>{t('common.cancel')}</Button>
            <Button onClick={addLevel}>{t('common.add')}</Button>
          </div>
        </div>
      </Modal>

      {/* Approver Modal */}
      <Modal isOpen={showApproverModal} onClose={() => setShowApproverModal(false)} title={t('approvalMatrix.addApprover')}>
        <div className="space-y-4">
          <div>
            <label htmlFor="approverType" className="block text-sm font-medium mb-1">{t('approvalMatrix.approverType')}</label>
            <select
              id="approverType"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={approverForm.approverType}
               onChange={(e) => setApproverForm((prev) => ({ ...prev, approverType: e.target.value } as ApprovalMatrixApprover))}
            >
              <option value="role">Role</option>
              <option value="user">User</option>
            </select>
          </div>
          <div>
            <label htmlFor="approverId" className="block text-sm font-medium mb-1">{t('approvalMatrix.approverId')}</label>
            <input
              id="approverId"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              placeholder={approverForm.approverType === 'role' ? 'e.g. audit_manager' : 'e.g. user UUID'}
              value={approverForm.approverId}
              onChange={(e) => setApproverForm((prev) => ({ ...prev, approverId: e.target.value }))}
            />
            <p className="text-xs text-gray-400 mt-1">
              {approverForm.approverType === 'role'
                ? t('approvalMatrix.roleHint')
                : t('approvalMatrix.userHint')}
            </p>
          </div>
          <div>
            <label htmlFor="approverOrder" className="block text-sm font-medium mb-1">{t('approvalMatrix.order')}</label>
            <input
              id="approverOrder"
              type="number"
              min={0}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={approverForm.order || 0}
              onChange={(e) => setApproverForm((prev) => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowApproverModal(false)}>{t('common.cancel')}</Button>
            <Button onClick={addApprover}>{t('common.add')}</Button>
          </div>
        </div>
      </Modal>

      {/* Rule Modal */}
      <Modal isOpen={showRuleModal} onClose={() => setShowRuleModal(false)} title={t('approvalMatrix.addRule')}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ruleField" className="block text-sm font-medium mb-1">{t('approvalMatrix.field')}</label>
              <input
                id="ruleField"
                className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="e.g. severity"
                value={ruleForm.field}
                onChange={(e) => setRuleForm((prev) => ({ ...prev, field: e.target.value }))}
              />
            </div>
            <div>
              <label htmlFor="ruleOperator" className="block text-sm font-medium mb-1">{t('approvalMatrix.operator')}</label>
              <select
                id="ruleOperator"
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={ruleForm.operator}
                onChange={(e) => setRuleForm((prev) => ({ ...prev, operator: e.target.value } as ApprovalMatrixRule))}
              >
                {CONDITION_OPERATORS.map((op) => (
                  <option key={op.value} value={op.value}>{op.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="ruleValue" className="block text-sm font-medium mb-1">{t('approvalMatrix.value')}</label>
            <input
              id="ruleValue"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              placeholder="e.g. critical"
              value={ruleForm.value}
              onChange={(e) => setRuleForm((prev) => ({ ...prev, value: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="rulePriority" className="block text-sm font-medium mb-1">{t('approvalMatrix.priority')}</label>
            <input
              id="rulePriority"
              type="number"
              min={0}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={ruleForm.priority || 0}
              onChange={(e) => setRuleForm((prev) => ({ ...prev, priority: parseInt(e.target.value) || 0 }))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowRuleModal(false)}>{t('common.cancel')}</Button>
            <Button onClick={addRule}>{t('common.add')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
