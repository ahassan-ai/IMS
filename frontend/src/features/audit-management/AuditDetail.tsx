import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, FileText, Users, User, AlertTriangle, Clock, ClipboardList, Paperclip, Activity, CheckSquare, ShieldAlert, RefreshCw, Calendar, Loader2, DoorOpen, DoorClosed } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { auditService } from '@/services/audit.service';
import { checklistService } from '@/services/checklist.service';
import type { Audit, AuditRisk, AuditFollowUp, AuditActivityLog, AuditAgendaItem, Attachment, Finding, Ncr, Document, ChecklistSection, ChecklistQuestion, ChecklistTemplate } from '@/types';
import type { User as UserType } from '@/types';

export default function AuditDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const queryClient = useQueryClient();

  const { data: audit, isLoading, isError, refetch } = useQuery({
    queryKey: ['audit', id],
    queryFn: () => auditService.getById(id!),
    enabled: !!id,
  });

  const [nextStatus, setNextStatus] = useState('');
  const [activityInput, setActivityInput] = useState('');

  const statusMutation = useMutation({
    mutationFn: (status: string) => auditService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleGenerateNcr = () => navigate(`/ncrs/new?auditId=${id}`);
  const handleAdvanceStatus = () => { if (nextStatus) statusMutation.mutate(nextStatus); };

  const activityMutation = useMutation({
    mutationFn: (description: string) => auditService.addActivityLog(id!, { action: 'comment', description }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audit', id] });
      setActivityInput('');
      toast.success(t('common.success'));
    },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const { data: checklistResponses } = useQuery({
    queryKey: ['checklist-responses', id],
    queryFn: () => checklistService.getResponses(id!),
    enabled: !!id,
  });

  const { data: checklistTemplate } = useQuery({
    queryKey: ['checklist-templates'],
    queryFn: () => checklistService.getAllTemplates(),
  });

  const firstTemplate = 'data' in (checklistTemplate || {}) ? (checklistTemplate as unknown as { data: ChecklistTemplate[] }).data?.[0] : (checklistTemplate as unknown as ChecklistTemplate[])?.[0];
  const totalQuestions = firstTemplate?.sections?.flatMap((s: { questions: ChecklistQuestion[] }) => s.questions)?.length || 0;
  const totalAnswered = checklistResponses?.length || 0;
  const totalChecklist = totalQuestions || totalAnswered || 0;

  const severityBadge = (sev: string) => {
    const map: Record<string, { variant: 'warning' | 'info' | 'default' | 'success' | 'danger'; label: string }> = {
      major: { variant: 'warning', label: t('finding.severity.major') },
      minor: { variant: 'info', label: t('finding.severity.minor') },
      observation: { variant: 'default', label: t('finding.severity.observation') },
      ofi: { variant: 'success', label: t('finding.severity.ofi') },
    };
    const m = map[sev] || map.minor;
    return <Badge variant={m.variant}>{m.label}</Badge>;
  };

  const catBadge = (cat: string) => {
    const map: Record<string, string> = {
      audit_plan: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      checklist: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      evidence: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      prior_report: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    };
    const labels: Record<string, string> = {
      audit_plan: 'Audit Plan',
      checklist: 'Checklist',
      evidence: 'Evidence',
      prior_report: 'Prior Report',
    };
    return <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${map[cat] || 'bg-gray-50 text-gray-700'}`}>{labels[cat] || cat}</span>;
  };

  const statusColor = (s: string) => {
    const map: Record<string, string> = { open: 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400', closed: 'text-green-600 bg-green-50 dark:bg-green-900/30 dark:text-green-400', mitigated: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400', accepted: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400' };
    return map[s] || 'text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400';
  };

  const auditDisplay: Partial<Audit> = audit || {};
  const status = auditDisplay.status || 'draft';
  const auditNumber = auditDisplay.auditNumber || '';
  const auditTitle = auditDisplay.title || '';
  const auditType = auditDisplay.auditType || '';
  const auditDept = auditDisplay.department?.name || '';
  const auditStart = auditDisplay.startDate || '';
  const displayStart = auditStart ? new Date(auditStart).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  const auditDuration = auditDisplay.duration || 0;
  const displayDuration = auditDuration === 4 ? 'Half Day (4h)' : auditDuration === 8 ? 'Full Day (8h)' : auditDuration >= 16 ? `${Math.round(auditDuration / 8)} Days` : auditDuration > 0 ? `${auditDuration}h` : '';
  const auditClauses = Array.isArray(auditDisplay.clauses) ? auditDisplay.clauses.map((c) => c).join(', ') : auditDisplay.clauses || '';
  const leadAuditor = auditDisplay.leadAuditor;
  const leadAuditorName = leadAuditor
    ? [leadAuditor.firstName, leadAuditor.lastName].filter(Boolean).join(' ') || ''
    : '';

  const findings = auditDisplay.findings || [];
  const ncrs = auditDisplay.ncrs || [];
  const risks = auditDisplay.risks || [];
  const followUps = auditDisplay.followUps || [];
  const activityLogs = auditDisplay.activityLogs || [];
  const attachments = auditDisplay.attachments || [];
  const planItems = auditDisplay.agendas
    ? [...auditDisplay.agendas].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    : [];

  const majorCount = findings.filter((f: Finding) => f.severity === 'major').length;
  const minorCount = findings.filter((f: Finding) => f.severity === 'minor').length;
  const obsCount = findings.filter((f: Finding) => f.severity === 'observation' || (f as unknown as { severity: string }).severity === 'ofi').length;

  const tabs = [
    {
      id: 'overview',
      label: t('auditManagement.overview'),
      icon: <FileText className="h-4 w-4" />,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title={t('auditManagement.scope')}>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{auditDisplay.scope || t('common.noData')}</p>
            </Card>
            <Card title={t('auditManagement.objectives') + ' & Criteria'}>
              <div className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                <p className="mb-2"><strong className="text-gray-900 dark:text-gray-100 text-xs uppercase tracking-wide">{t('auditManagement.objectives')}</strong><br />{auditDisplay.objectives || t('common.noData')}</p>
                <p><strong className="text-gray-900 dark:text-gray-100 text-xs uppercase tracking-wide">Criteria</strong><br />{auditDisplay.criteria || t('common.noData')}</p>
              </div>
            </Card>
          </div>
          <Card title={t('auditManagement.auditorTeam')}>
            <div className="flex flex-wrap gap-4">
                  {[leadAuditor && { initials: (leadAuditorName.charAt(0) || 'A').toUpperCase(), name: leadAuditorName, role: 'Lead Auditor', color: 'bg-blue-500' }, ...(auditDisplay.auditors || []).map((a: UserType) => ({ initials: (a.firstName?.charAt(0) || 'U').toUpperCase(), name: `${a.firstName || ''} ${a.lastName || ''}`.trim() || 'Unknown', role: 'Auditor', color: 'bg-purple-500' }))].filter((x): x is { initials: string; name: string; role: string; color: string } => x != null).map((m, i) => (
                <div key={m.name} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50 border dark:border-gray-800 rounded-lg px-4 py-3">
                  <div className={`w-9 h-9 rounded-full ${m.color} flex items-center justify-center text-white text-xs font-bold`}>{m.initials}</div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{m.name}</p>
                    <p className="text-xs text-gray-500">{m.role}</p>
                  </div>
                </div>
              )) || <p className="text-sm text-gray-500">No team members assigned.</p>}
            </div>
          </Card>
        </div>
      ),
    },
    {
      id: 'plan',
      label: t('auditManagement.plan'),
      icon: <ClipboardList className="h-4 w-4" />,
      badge: planItems.length,
      content: planItems.length ? (
        <div className="space-y-4">
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => navigate(`/audit-planning/${id}/plan`)} icon={<ClipboardList className="h-4 w-4" />}>{t('auditPlanning.auditPlan')}</Button>
            <Button size="sm" onClick={() => navigate(`/audit-planning/${id}/agenda`)} icon={<Calendar className="h-4 w-4" />}>{t('auditPlanning.agendaBuilder')}</Button>
          </div>
          <Card title={'Audit Plan — ' + auditNumber}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b dark:border-gray-800">
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500 w-36">{t('auditManagement.time')}</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('auditPlanning.activity')}</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('auditManagement.area')}</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('auditPlanning.responsible')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-800">
                  {planItems.map((item, i: number) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-900 dark:text-gray-100">{item.startTime ? new Date(item.startTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : (item as AuditAgendaItem & { time?: string }).time || item.title}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{item.description || (item as AuditAgendaItem & { activity?: string }).activity || item.title}</td>
                      <td className="px-4 py-3 text-gray-500">{item.area || '—'}</td>
                      <td className="px-4 py-3 text-gray-500">{item.responsible || (item as AuditAgendaItem & { auditor?: string }).auditor || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 text-sm space-y-3">
          <p>{t('common.noData')}</p>
          <div className="flex justify-center gap-2">
            <Button size="sm" variant="outline" onClick={() => navigate(`/audit-planning/${id}/plan`)} icon={<ClipboardList className="h-4 w-4" />}>{t('auditPlanning.auditPlan')}</Button>
            <Button size="sm" onClick={() => navigate(`/audit-planning/${id}/agenda`)} icon={<Calendar className="h-4 w-4" />}>{t('auditPlanning.agendaBuilder')}</Button>
          </div>
        </div>
      ),
    },
    {
      id: 'checklist',
      label: t('auditManagement.checklist'),
      icon: <CheckSquare className="h-4 w-4" />,
      badge: totalChecklist,
      content: (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{firstTemplate?.name || 'Checklist'}</p>
              <p className="text-xs text-gray-500 mt-0.5">{totalAnswered} of {totalChecklist} items answered</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${totalChecklist ? Math.round(totalAnswered / totalChecklist * 100) : 0}%` }} />
              </div>
              <span className="text-xs font-medium text-gray-500">{totalChecklist ? Math.round(totalAnswered / totalChecklist * 100) : 0}%</span>
            </div>
          </div>
          {checklistResponses && checklistResponses.length > 0 ? (
            (() => {
              const grouped: Record<string, typeof checklistResponses> = {};
              checklistResponses.forEach(r => {
                const sectionTitle = r.question?.section?.title || r.question?.sectionId || 'General';
                if (!grouped[sectionTitle]) grouped[sectionTitle] = [];
                grouped[sectionTitle].push(r);
              });
              return Object.entries(grouped).map(([sectionTitle, items]) => (
                <div key={sectionTitle} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden">
                  <div className="bg-gray-900 dark:bg-gray-800 text-white px-4 py-2.5 text-sm font-semibold">{sectionTitle}</div>
                  {items.map((r) => (
                    <div key={r.id} className="grid grid-cols-1 md:grid-cols-[1fr_180px] gap-3 px-4 py-3 border-t border-gray-100 dark:border-gray-800 even:bg-gray-50 dark:even:bg-gray-800/30">
                      <div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{r.question?.questionText || ''}</p>
                        {r.notes && <p className="text-xs text-gray-400 mt-1">{r.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        {r.compliance && (
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${r.compliance === 'conformity' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : r.compliance === 'non_conformity' ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400' : r.compliance === 'observation' ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
                            {t(`checklist.${r.compliance}`)}
                          </span>
                        )}
                        <span className="text-xs text-gray-400">{r.response}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ));
            })()
          ) : (
            <div className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</div>
          )}
        </div>
      ),
    },
    {
      id: 'findings',
      label: t('auditManagement.findings'),
      icon: <AlertTriangle className="h-4 w-4" />,
      badge: findings.length,
      content: findings.length ? (
        <div className="space-y-3">
          {findings.map((f: Finding) => (
            <div key={f.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <span className="text-xs font-bold font-mono text-primary-600 dark:text-primary-400 bg-gray-50 dark:bg-gray-800/50 px-2 py-0.5 rounded">{f.findingNumber || (f as Finding & { ref?: string }).ref}</span>
                {severityBadge(f.severity)}
                    <span className="text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded">{(f as Finding & { clause?: string }).clause || (f.clauseId?.slice(0, 8) || '—')}</span>
                <span className="ml-auto text-xs text-gray-400">{t('auditManagement.department')}: {f.department?.name || (f as Finding & { area?: string }).area || '—'}</span>
              </div>
              <div className="px-4 py-3">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">{f.description || (f as Finding & { title?: string }).title}</p>
                <div className="flex flex-wrap gap-4 text-xs text-gray-500 mt-2">
                  <span>Owner: <strong className="text-gray-700 dark:text-gray-300">{f.responsibleUser ? `${f.responsibleUser.firstName || ''} ${f.responsibleUser.lastName || ''}`.trim() : (f as Finding & { owner?: string }).owner || '—'}</strong></span>
                  {f.ncr && <span>NCR: <strong className="text-red-600 dark:text-red-400">{f.ncr.reference || (f as Finding & { ncrRef?: string }).ncrRef || '—'}</strong></span>}
                </div>
                <div className="flex gap-2 mt-3"><StatusBadge status={f.status} type="finding" /></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</div>
      ),
    },
    {
      id: 'ncrs',
      label: t('auditManagement.ncrs'),
      icon: <AlertTriangle className="h-4 w-4" />,
      badge: ncrs.length,
      content: ncrs.length ? (
        <div className="space-y-3">
          {ncrs.map((n: Ncr) => (
            <div key={n.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex items-center gap-4">
              <div className="font-mono text-sm font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-2.5 py-1 rounded shrink-0">{(n as Ncr & { ncrNumber?: string }).ncrNumber || (n as Ncr & { ref?: string }).ref}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{n.description || n.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">Source: Internal Audit &middot; {severityBadge(n.severity || (n as Ncr & { riskLevel?: string }).riskLevel)} &middot; {n.department?.name || (n as Ncr & { area?: string }).area || '—'} &middot; Opened {(n as Ncr & { openedDate?: string }).openedDate ? new Date((n as Ncr & { openedDate?: string }).openedDate!).toLocaleDateString('en-GB') : (n as Ncr & { opened?: string }).opened || '—'}</p>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <StatusBadge status={n.status} type="ncr" />
                <Button variant="secondary" size="sm">{t('common.view')} NCR →</Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</div>
      ),
    },
    {
      id: 'risks',
      label: 'Risks',
      icon: <ShieldAlert className="h-4 w-4" />,
      badge: risks.length,
      content: risks.length ? (
        <div className="space-y-3">
          {risks.map((r: AuditRisk) => (
            <div key={r.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${r.likelihood === 'high' || r.likelihood === 'critical' ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400' : r.likelihood === 'medium' ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>{r.likelihood}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${r.impact === 'high' || r.impact === 'critical' ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400' : r.impact === 'medium' ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>{r.impact}</span>
                <span className={`ml-auto px-2 py-0.5 rounded text-xs font-semibold ${statusColor(r.status)}`}>{r.status}</span>
              </div>
              <div className="px-4 py-3">
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{r.riskDescription}</p>
                {r.mitigation && <div><p className="text-xs font-semibold uppercase text-gray-500 mb-1">Mitigation</p><p className="text-sm text-gray-600 dark:text-gray-400">{r.mitigation}</p></div>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</div>
      ),
    },
    {
      id: 'followup',
      label: t('auditManagement.followUp'),
      icon: <Clock className="h-4 w-4" />,
      badge: followUps.length,
      content: followUps.length ? (
        <div className="space-y-4">
          {followUps.map((fu: AuditFollowUp) => (
            <div key={fu.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Follow-up Requirements</h4>
                <span className={`px-2.5 py-0.5 rounded text-xs font-medium ${fu.status === 'completed' ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : fu.status === 'overdue' ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>{fu.status}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><p className="text-xs font-semibold uppercase text-gray-500 mb-1">Owner</p><p className="text-sm font-medium text-gray-900 dark:text-gray-100">{fu.ownerId || '—'}</p></div>
                <div><p className="text-xs font-semibold uppercase text-gray-500 mb-1">Due Date</p><p className="text-sm font-medium text-gray-900 dark:text-gray-100">{fu.dueDate || '—'}</p></div>
                <div className="md:col-span-2"><p className="text-xs font-semibold uppercase text-gray-500 mb-1">Notes</p><p className="text-sm text-gray-700 dark:text-gray-300">{fu.notes || 'No notes.'}</p></div>
                {fu.verificationDate && <div><p className="text-xs font-semibold uppercase text-gray-500 mb-1">Verification Date</p><p className="text-sm text-gray-700 dark:text-gray-300">{fu.verificationDate}</p></div>}
                {fu.verificationResult && <div><p className="text-xs font-semibold uppercase text-gray-500 mb-1">Result</p><p className="text-sm text-gray-700 dark:text-gray-300">{fu.verificationResult}</p></div>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-3 text-sm text-amber-800 dark:text-amber-300 flex items-start gap-2">
          <span className="text-base leading-none mt-0.5">⚠</span>
              <span>This audit has {ncrs.filter((n: Ncr) => n.status !== 'closed').length} open NCR{ncrs.filter((n: Ncr) => n.status !== 'closed').length !== 1 ? 's' : ''}.</span>
        </div>
      ),
    },
    {
      id: 'attachments',
      label: t('common.attachments'),
      icon: <Paperclip className="h-4 w-4" />,
      badge: attachments.length,
      content: attachments.length ? (
        <div>
          <div className="flex justify-end mb-3">
            <Button variant="primary" size="sm">{t('common.upload')}</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-gray-800">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('document.title')}</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('auditManagement.uploadedBy')}</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('common.date')}</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Size</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-800">
                {attachments.map((att: Attachment) => (
                  <tr key={att.id || (att as Attachment & { name?: string }).name} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">{att.fileName || (att as Attachment & { name?: string }).name}</td>
                    <td className="px-4 py-3">{catBadge((att as Attachment & { category?: string }).category ?? '')}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{(att as Attachment & { uploadedByName?: string }).uploadedByName || (att as Attachment & { uploadedBy?: string }).uploadedBy || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{att.uploadedAt ? new Date(att.uploadedAt).toLocaleDateString('en-GB') : (att as Attachment & { date?: string }).date || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{att.fileSize || (att as Attachment & { size?: string }).size || '—'}</td>
                    <td className="px-4 py-3"><Button variant="secondary" size="sm">⬇</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</div>
      ),
    },
    {
      id: 'activity',
      label: t('auditManagement.activityLog'),
      icon: <Activity className="h-4 w-4" />,
      badge: activityLogs.length,
      content: (
        <div className="space-y-4">
          <div className="flex gap-3">
            <input id="auditComment" name="auditComment" className="flex-1 px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 placeholder-gray-400" placeholder="Add a comment..." value={activityInput} onChange={(e) => setActivityInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && activityInput.trim()) activityMutation.mutate(activityInput.trim()); }} />
            <Button variant="primary" onClick={() => { if (activityInput.trim()) activityMutation.mutate(activityInput.trim()); }} disabled={!activityInput.trim() || activityMutation.isPending}>Post</Button>
          </div>
          <div className="space-y-0">
            {activityLogs.length ? activityLogs.map((act: AuditActivityLog, i: number) => (
              <div key={act.id || i} className="flex gap-3 pb-4 relative last:pb-0">
                {i < activityLogs.length - 1 && <div className="absolute left-[15px] top-7 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />}
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 border-2 border-gray-200 dark:border-gray-700" style={{ background: act.iconBg || (act as AuditActivityLog & { bg?: string }).bg }}>{act.icon}</div>
                <div className="pt-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{act.description || (act as AuditActivityLog & { title?: string }).title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{(act.userDisplayName || (act as AuditActivityLog & { by?: string }).by)} &middot; {act.createdAt ? new Date(act.createdAt).toLocaleString('en-GB') : (act as AuditActivityLog & { time?: string }).time}</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'opening-meeting',
      label: t('auditPlanning.openingMeeting'),
      icon: <DoorOpen className="h-4 w-4" />,
      content: (() => {
        const om = auditDisplay.openingMeeting as Record<string, unknown> | undefined;
        if (!om || !om.meetingDate) {
          return (
            <div className="text-center py-12 text-gray-500 text-sm space-y-3">
              <p>{t('common.noData')}</p>
              <Button size="sm" onClick={() => navigate(`/audit-planning/${id}/opening-meeting`)}>{t('auditPlanning.openingMeeting')}</Button>
            </div>
          );
        }
        return (
          <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
            <div className="flex justify-end">
              <Button size="sm" variant="outline" onClick={() => navigate(`/audit-planning/${id}/opening-meeting`)}>{t('common.edit')}</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><p className="text-xs font-semibold uppercase text-gray-500 mb-1">{t('auditPlanning.meetingDate')}</p><p className="text-sm text-gray-900 dark:text-gray-100">{om.meetingDate as string}</p></div>
              <div className="md:col-span-2"><p className="text-xs font-semibold uppercase text-gray-500 mb-1">{t('auditPlanning.attendees')}</p><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{(om.attendees as string) || '—'}</p></div>
              <div className="md:col-span-2"><p className="text-xs font-semibold uppercase text-gray-500 mb-1">{t('auditPlanning.openingStatement')}</p><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{(om.openingStatement as string) || '—'}</p></div>
              <div className="md:col-span-2"><p className="text-xs font-semibold uppercase text-gray-500 mb-1">{t('auditPlanning.minutes')}</p><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{(om.minutes as string) || '—'}</p></div>
            </div>
          </div>
        );
      })(),
    },
    {
      id: 'closing-meeting',
      label: t('auditPlanning.closingMeeting'),
      icon: <DoorClosed className="h-4 w-4" />,
      content: (() => {
        const cm = auditDisplay.closingMeeting as Record<string, unknown> | undefined;
        if (!cm || !cm.meetingDate) {
          return (
            <div className="text-center py-12 text-gray-500 text-sm space-y-3">
              <p>{t('common.noData')}</p>
              <Button size="sm" onClick={() => navigate(`/audit-planning/${id}/closing-meeting`)}>{t('auditPlanning.closingMeeting')}</Button>
            </div>
          );
        }
        return (
          <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
            <div className="flex justify-end">
              <Button size="sm" variant="outline" onClick={() => navigate(`/audit-planning/${id}/closing-meeting`)}>{t('common.edit')}</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><p className="text-xs font-semibold uppercase text-gray-500 mb-1">{t('auditPlanning.meetingDate')}</p><p className="text-sm text-gray-900 dark:text-gray-100">{cm.meetingDate as string}</p></div>
              <div className="md:col-span-2"><p className="text-xs font-semibold uppercase text-gray-500 mb-1">{t('auditPlanning.attendees')}</p><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{(cm.attendees as string) || '—'}</p></div>
              <div className="md:col-span-2"><p className="text-xs font-semibold uppercase text-gray-500 mb-1">{t('auditPlanning.closingStatement')}</p><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{(cm.closingStatement as string) || '—'}</p></div>
              <div className="md:col-span-2"><p className="text-xs font-semibold uppercase text-gray-500 mb-1">{t('auditPlanning.minutes')}</p><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{(cm.minutes as string) || '—'}</p></div>
            </div>
          </div>
        );
      })(),
    },
    {
      id: 'documents',
      label: t('document.title'),
      icon: <FileText className="h-4 w-4" />,
      badge: (auditDisplay.documents || []).length,
      content: (auditDisplay.documents || []).length ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b dark:border-gray-800">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('document.documentCode')}</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('document.title')}</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('document.version')}</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('document.clause')}</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{t('common.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-800">
              {(auditDisplay.documents || []).map((doc: Document) => (
                <tr key={doc.id || (doc as Document & { ref?: string }).ref} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3 font-mono text-xs text-primary-600 dark:text-primary-400">{doc.code || (doc as Document & { ref?: string }).ref || doc.id}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{doc.title}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{(doc as Document & { version?: string }).version || doc.currentVersion || '—'}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{(doc as Document & { clause?: string }).clause || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={doc.status} type="document" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</div>
      ),
    },
  ];

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" /></div>;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <AlertTriangle className="h-12 w-12 text-red-400" />
        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('common.error')}</p>
        <p className="text-sm text-gray-500">{t('error.loadFailed')}</p>
        <Button onClick={() => refetch()} icon={<RefreshCw className="h-4 w-4" />}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/audits')} icon={<ArrowLeft className="h-4 w-4" />}>
          {t('common.back')}
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => navigate(`/audits/${id}/edit`)}>{t('common.edit')}</Button>
          <Button variant="secondary" size="sm" onClick={handleGenerateNcr}>{t('auditManagement.generateNcr')}</Button>
          <div className="flex items-center gap-1">
            {(() => {
              const validTransitions: Record<string, string[]> = {
                draft: ['planned', 'cancelled'],
                planned: ['in_progress', 'cancelled'],
                in_progress: ['completed', 'on_hold', 'cancelled'],
                on_hold: ['in_progress', 'cancelled'],
                completed: ['closed'],
              };
              const allowed = validTransitions[status] || [];
              return (
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                >
                  <option value="">{t('auditManagement.selectNextStatus')}</option>
                  {allowed.map(s => (
                    <option key={s} value={s}>{t(`audit.status.${s.replace(/_([a-z])/g, (_, l) => l.toUpperCase())}`, s)}</option>
                  ))}
                </select>
              );
            })()}
            <Button variant="primary" size="sm" onClick={handleAdvanceStatus} disabled={!nextStatus || statusMutation.isPending} icon={statusMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : undefined}>
              {t('auditManagement.advanceStatus')}
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5">
        <div className="flex justify-between items-start">
          <div className="text-lg font-bold font-mono text-primary-600 dark:text-primary-400">{auditNumber}</div>
          <div className="flex flex-col items-end gap-1.5">
            <StatusBadge status={status} type="audit" />
            {displayDuration && <span className="text-xs text-gray-500"><Clock className="h-3.5 w-3.5 inline mr-1" />{displayDuration}</span>}
            {auditStart && <span className="text-xs text-gray-500"><Calendar className="h-3.5 w-3.5 inline mr-1" />{displayStart}</span>}
          </div>
        </div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-2">{auditTitle}</h1>
        <div className="flex justify-between items-center mt-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex gap-x-6">
            <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-blue-500" /> <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold px-2 py-0.5 rounded">{auditType}</span></div>
            <div className="flex items-center gap-2"><ClipboardList className="h-4 w-4 text-gray-400" /> <strong className="text-gray-900 dark:text-gray-100">{auditDept}</strong></div>
            <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-gray-400" /> <strong className="text-gray-900 dark:text-gray-100">{displayStart}</strong></div>
            <div className="flex items-center gap-2"><User className="h-4 w-4 text-gray-400" /> <strong className="text-gray-900 dark:text-gray-100">{leadAuditorName}</strong></div>
            <div className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-blue-500" /> <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold px-2 py-0.5 rounded">ISO 9001:2015</span></div>
            {auditClauses && <div className="flex items-center gap-2"><Paperclip className="h-4 w-4 text-gray-400" /> <span>Clauses: <strong className="text-gray-900 dark:text-gray-100">{auditClauses}</strong></span></div>}
          </div>
          <div className="flex gap-1.5 items-center shrink-0">
            {majorCount > 0 && <span className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold px-2 py-0.5 rounded">{majorCount} Major NC</span>}
            {minorCount > 0 && <span className="bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold px-2 py-0.5 rounded">{minorCount} Minor NC</span>}
            {obsCount > 0 && <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold px-2 py-0.5 rounded">{obsCount} Obs</span>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6">
        <div className="min-w-0">
          <Tabs tabs={tabs} defaultTab="overview" />
        </div>
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 sticky top-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-3">{t('auditManagement.auditReference')}</h3>
            {[
              { label: 'Created By', value: auditDisplay.createdBy || '—' },
              { label: 'Created At', value: auditDisplay.createdAt ? new Date(auditDisplay.createdAt).toLocaleString('en-GB') : '—' },
              { label: 'Department', value: auditDept || '—' },
              { label: 'Auditee', value: (auditDisplay.auditees || []).map((a: UserType) => `${a.firstName || ''} ${a.lastName || ''}`.trim()).filter(Boolean).join(', ') || '—' },
              { label: 'ISO Standard', value: <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold px-1.5 py-0.5 rounded">{auditDisplay.standard || 'ISO 9001:2015'}</span> },
              { label: 'ISO Clauses', value: auditClauses || '—' },
              { label: 'Status', value: <StatusBadge status={status} type="audit" /> },
              { label: 'Risk Level', value: <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Medium</span> },
              { label: 'Open NCRs', value: <span className="text-red-600 dark:text-red-400 font-semibold">{ncrs.filter((n: Ncr) => n.status !== 'closed').length} NCRs Open</span> },
            ].map((item) => (
              <div key={item.label} className="py-2 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{item.label}</p>
                <p className="text-sm text-gray-900 dark:text-gray-100 mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
