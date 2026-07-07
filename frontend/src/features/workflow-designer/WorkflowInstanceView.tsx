import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Play, Square, CheckSquare, GitBranch, AlertCircle, Clock, User, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/Button';

import { Modal } from '@/components/ui/Modal';
import { workflowDesignerService } from '@/services/workflow-designer.service';
import type { WorkflowInstance, WorkflowTransition } from '@/types';
import toast from 'react-hot-toast';

export default function WorkflowInstanceView() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [showTransitionModal, setShowTransitionModal] = useState(false);
  const [selectedTransition, setSelectedTransition] = useState<WorkflowTransition | null>(null);
  const [comment, setComment] = useState('');

  const { data: instance, isLoading } = useQuery({
    queryKey: ['workflow-instance', id],
    queryFn: () => workflowDesignerService.getInstanceById(id!),
    enabled: !!id,
  });

  const transitionMutation = useMutation({
    mutationFn: (data: { transitionId: string; comment?: string }) =>
      workflowDesignerService.executeTransition(id!, data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['workflow-instance', id] });
      setShowTransitionModal(false);
      setComment('');
    },
    onError: () => toast.error(t('common.error')),
  });

  const terminateMutation = useMutation({
    mutationFn: () => workflowDesignerService.terminateInstance(id!),
    onSuccess: () => {
      toast.success(t('workflowDesigner.instanceTerminated'));
      queryClient.invalidateQueries({ queryKey: ['workflow-instance', id] });
    },
    onError: () => toast.error(t('common.error')),
  });

  if (isLoading) return <div className="p-8 text-center">{t('common.loading')}</div>;
  if (!instance) return <div className="p-8 text-center">{t('common.notFound')}</div>;

  const def = instance.workflowDefinition;
  const currentStage = instance.currentStage;
  const stages = def?.stages || [];
  const transitions = def?.transitions || [];

  const availableTransitions = transitions.filter((t) => t.fromStageId === instance.currentStageId);

  const getStageIcon = (type: string) => {
    const icons: Record<string, React.ComponentType<{ className?: string }>> = { start: Play, end: Square, task: CheckSquare, approval: AlertCircle, condition: GitBranch };
    const Icon = icons[type] || CheckSquare;
    return <Icon className="w-4 h-4" />;
  };

  const getStageColor = (type: string) => {
    const colors: Record<string, string> = {
      start: 'border-green-400 bg-green-50',
      end: 'border-red-400 bg-red-50',
      task: 'border-blue-400 bg-blue-50',
      approval: 'border-amber-400 bg-amber-50',
      condition: 'border-purple-400 bg-purple-50',
    };
    return colors[type] || 'border-gray-300 bg-gray-50';
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('workflowDesigner.instanceDetail')}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {def?.name} - {instance.entityType}:{instance.entityId.slice(0, 8)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            instance.status === 'active' ? 'bg-green-100 text-green-800' :
            instance.status === 'completed' ? 'bg-blue-100 text-blue-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {instance.status}
          </span>
          {instance.status === 'active' && (
            <Button variant="outline" className="text-red-500" onClick={() => terminateMutation.mutate()}>
              {t('workflowDesigner.terminate')}
            </Button>
          )}
        </div>
      </div>

      {/* Workflow Progress */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold mb-4">{t('workflowDesigner.workflowProgress')}</h2>
        <div className="flex items-start gap-2 overflow-x-auto pb-4">
          {stages
            .sort((a, b) => a.order - b.order)
            .map((stage, idx) => {
              const isCurrent = stage.id === currentStage?.id;
              const isPast = stages.indexOf(stage) < stages.indexOf(currentStage!);
              return (
                <div key={stage.id} className="flex items-center gap-2">
                  <div
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 min-w-[140px] ${
                      isCurrent ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : getStageColor(stage.type)
                    } ${isPast ? 'opacity-60' : ''}`}
                  >
                    {getStageIcon(stage.type)}
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{stage.label || stage.name}</div>
                      <div className="text-xs text-gray-500 capitalize">{stage.type}</div>
                    </div>
                  </div>
                  {idx < stages.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-gray-300 flex-shrink-0" />
                  )}
                </div>
              );
            })}
        </div>
      </div>

      {/* Available Actions */}
      {instance.status === 'active' && availableTransitions.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">{t('workflowDesigner.availableActions')}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {availableTransitions.map((transition) => (
              <button
                key={transition.id}
                className="flex items-center gap-3 p-4 rounded-lg border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-colors text-left"
                onClick={() => {
                  setSelectedTransition(transition);
                  setShowTransitionModal(true);
                }}
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <ArrowRight className="w-5 h-5 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate">{transition.label || transition.name}</div>
                  <div className="text-xs text-gray-500">
                    → {stages.find((s) => s.id === transition.toStageId)?.label || 'Next'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Context Data */}
      {instance.context && Object.keys(instance.context).length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">{t('workflowDesigner.contextData')}</h2>
          <pre className="bg-gray-50 rounded-lg p-4 text-sm overflow-auto max-h-60">
            {JSON.stringify(instance.context, null, 2)}
          </pre>
        </div>
      )}

      {/* History */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold mb-4">{t('workflowDesigner.history')}</h2>
        <div className="space-y-3">
          {instance.history?.length === 0 && (
            <p className="text-gray-500 text-sm">{t('common.noData')}</p>
          )}
          {instance.history?.map((entry) => {
            const from = stages.find((s) => s.id === entry.fromStageId);
            const to = stages.find((s) => s.id === entry.toStageId);
            return (
              <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4 text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm capitalize">{entry.action}</span>
                    {from && <span className="text-sm text-gray-500">from {from.label || from.name}</span>}
                    {to && (
                      <>
                        <ArrowRight className="w-3 h-3 text-gray-400" />
                        <span className="text-sm text-gray-500">to {to.label || to.name}</span>
                      </>
                    )}
                  </div>
                  {entry.comment && (
                    <div className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      {entry.comment}
                    </div>
                  )}
                  {entry.userId && (
                    <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {entry.userId}
                    </div>
                  )}
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(entry.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transition Modal */}
      <Modal isOpen={showTransitionModal} onClose={() => setShowTransitionModal(false)} title={t('workflowDesigner.executeTransition')}>
        {selectedTransition && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
              <div className="font-medium">{selectedTransition.label || selectedTransition.name}</div>
              <div className="text-sm text-gray-500 mt-1">
                {stages.find((s) => s.id === selectedTransition.fromStageId)?.label || 'Current'} → {stages.find((s) => s.id === selectedTransition.toStageId)?.label || 'Next'}
              </div>
              {selectedTransition.conditionConfig && (
                <div className="mt-2 text-xs text-purple-600 flex items-center gap-1">
                  <GitBranch className="w-3 h-3" />
                  Condition: {selectedTransition.conditionConfig.field} {selectedTransition.conditionConfig.operator} {String(selectedTransition.conditionConfig.value)}
                </div>
              )}
            </div>
            <div>
              <label htmlFor="transitionComment" className="block text-sm font-medium mb-1">{t('common.comments')}</label>
              <textarea
                id="transitionComment"
                className="w-full border rounded-lg px-3 py-2 text-sm"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowTransitionModal(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                onClick={() => transitionMutation.mutate({ transitionId: selectedTransition.id, comment })}
                loading={transitionMutation.isPending}
              >
                {t('workflowDesigner.executeTransition')}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
