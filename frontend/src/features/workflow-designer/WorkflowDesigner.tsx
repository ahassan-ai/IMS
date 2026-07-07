import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight, Save, Plus, Trash2, Settings, Type, CheckSquare,
  GitBranch, Play, Square, AlertCircle, GripVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { workflowDesignerService } from '@/services/workflow-designer.service';
import type { WorkflowDefinition, WorkflowStage, WorkflowTransition } from '@/types';
import toast from 'react-hot-toast';

interface CanvasNode {
  id: string;
  workflowDefinitionId: string;
  name: string;
  label: string;
  type: string;
  positionX: number;
  positionY: number;
  config: Record<string, unknown>;
  assignableRoles: string[];
  assignableUsers: string[];
}

interface CanvasEdge {
  id: string;
  workflowDefinitionId: string;
  fromStageId: string;
  toStageId: string;
  name: string;
  label: string;
  conditionExpression: string;
  conditionConfig: Record<string, unknown>;
  isAutomatic: boolean;
}

const STAGE_TYPES = [
  { value: 'start', label: 'Start', icon: Play, color: 'bg-green-500' },
  { value: 'end', label: 'End', icon: Square, color: 'bg-red-500' },
  { value: 'task', label: 'Task', icon: CheckSquare, color: 'bg-blue-500' },
  { value: 'approval', label: 'Approval', icon: Type, color: 'bg-amber-500' },
  { value: 'condition', label: 'Condition', icon: GitBranch, color: 'bg-purple-500' },
];

const CONDITION_OPERATORS = [
  { value: 'equals', label: 'Equals' },
  { value: 'not_equals', label: 'Not Equals' },
  { value: 'greater_than', label: 'Greater Than' },
  { value: 'less_than', label: 'Less Than' },
  { value: 'contains', label: 'Contains' },
  { value: 'in', label: 'In (comma-separated)' },
];

export default function WorkflowDesigner() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const canvasRef = useRef<HTMLDivElement>(null);
  const isNew = !id || id === 'new';

  const [definition, setDefinition] = useState<Partial<WorkflowDefinition>>({
    name: '',
    description: '',
    entityType: 'audit',
    config: {},
  });
  const [nodes, setNodes] = useState<CanvasNode[]>([]);
  const [edges, setEdges] = useState<CanvasEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<CanvasNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<CanvasEdge | null>(null);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [showStageModal, setShowStageModal] = useState(false);
  const [showTransitionModal, setShowTransitionModal] = useState(false);
  const [showDefinitionModal, setShowDefinitionModal] = useState(isNew);
  const [newStage, setNewStage] = useState<Partial<CanvasNode>>({
    name: '', label: '', type: 'task', positionX: 100, positionY: 100,
    config: {}, assignableRoles: [], assignableUsers: [],
  });
  const [newEdge, setNewEdge] = useState<Partial<CanvasEdge>>({
    name: '', label: '', conditionExpression: '', conditionConfig: {}, isAutomatic: false,
  });

  const { data: existingDef, isLoading } = useQuery({
    queryKey: ['workflow-definition', id],
    queryFn: () => workflowDesignerService.getDefinitionById(id!),
    enabled: !isNew && !!id,
  });

  useEffect(() => {
    if (existingDef) {
      setDefinition({
        id: existingDef.id,
        name: existingDef.name,
        description: existingDef.description,
        entityType: existingDef.entityType,
        config: existingDef.config,
      });
      setNodes(
        (existingDef.stages || []).map((s: WorkflowStage) => ({
          id: s.id,
          workflowDefinitionId: s.workflowDefinitionId,
          name: s.name,
          label: s.label || s.name,
          type: s.type,
          positionX: s.positionX,
          positionY: s.positionY,
          config: s.config || {},
          assignableRoles: s.assignableRoles || [],
          assignableUsers: s.assignableUsers || [],
        }))
      );
      setEdges(
        (existingDef.transitions || []).map((t: WorkflowTransition) => ({
          id: t.id,
          workflowDefinitionId: t.workflowDefinitionId,
          fromStageId: t.fromStageId,
          toStageId: t.toStageId,
          name: t.name,
          label: t.label || t.name,
          conditionExpression: t.conditionExpression || '',
          conditionConfig: t.conditionConfig || {},
          isAutomatic: t.isAutomatic,
        }))
      );
    }
  }, [existingDef]);

  const saveMutation = useMutation({
    mutationFn: () => workflowDesignerService.saveWorkflow({
      definition: { id: definition.id || 'new', config: definition.config },
      stages: nodes.map((n) => ({
        id: n.id?.startsWith('new_') ? undefined : n.id,
        workflowDefinitionId: definition.id,
        name: n.name,
        label: n.label,
        type: n.type,
        positionX: n.positionX,
        positionY: n.positionY,
        config: n.config,
        assignableRoles: n.assignableRoles,
        assignableUsers: n.assignableUsers,
      })),
      transitions: edges.map((e) => ({
        id: e.id?.startsWith('new_') ? undefined : e.id,
        workflowDefinitionId: definition.id,
        fromStageId: e.fromStageId,
        toStageId: e.toStageId,
        name: e.name,
        label: e.label,
        conditionExpression: e.conditionExpression,
        conditionConfig: e.conditionConfig,
        isAutomatic: e.isAutomatic,
      })),
    }),
    onSuccess: (data) => {
      toast.success(t('common.success'));
      setDefinition((prev) => ({ ...prev, id: data.id }));
      queryClient.invalidateQueries({ queryKey: ['workflow-definitions'] });
      if (isNew) navigate(`/workflows/${data.id}/edit`, { replace: true });
    },
    onError: () => toast.error(t('common.error')),
  });

  const createDefinitionMutation = useMutation({
    mutationFn: () => workflowDesignerService.createDefinition({
      name: definition.name,
      description: definition.description,
      entityType: definition.entityType,
      config: definition.config,
    }),
    onSuccess: (data) => {
      setDefinition((prev) => ({ ...prev, id: data.id }));
      setShowDefinitionModal(false);
      toast.success(t('common.success'));
      if (isNew) navigate(`/workflows/${data.id}/edit`, { replace: true });
    },
    onError: () => toast.error(t('common.error')),
  });

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setSelectedNode(null);
      setSelectedEdge(null);
    }
  }, []);

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;
    setDraggingNode(nodeId);
    setDragOffset({
      x: e.clientX - node.positionX,
      y: e.clientY - node.positionY,
    });
  };

  const handleCanvasMouseMove = useCallback((e: MouseEvent) => {
    if (!draggingNode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    setNodes((prev) =>
      prev.map((n) =>
        n.id === draggingNode
          ? { ...n, positionX: Math.max(0, e.clientX - dragOffset.x), positionY: Math.max(0, e.clientY - dragOffset.y) }
          : n
      )
    );
  }, [draggingNode, dragOffset]);

  const handleCanvasMouseUp = useCallback(() => {
    setDraggingNode(null);
  }, []);

  useEffect(() => {
    if (draggingNode) {
      window.addEventListener('mousemove', handleCanvasMouseMove);
      window.addEventListener('mouseup', handleCanvasMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleCanvasMouseMove);
        window.removeEventListener('mouseup', handleCanvasMouseUp);
      };
    }
  }, [draggingNode, handleCanvasMouseMove, handleCanvasMouseUp]);

  const addNode = () => {
    const id = `new_${Date.now()}`;
    setNodes((prev) => [
      ...prev,
      {
        id,
        workflowDefinitionId: definition.id || '',
        name: newStage.name || `Stage ${prev.length + 1}`,
        label: newStage.label || newStage.name || `Stage ${prev.length + 1}`,
        type: newStage.type || 'task',
        positionX: 100 + Math.random() * 200,
        positionY: 100 + Math.random() * 200,
        config: {},
        assignableRoles: [],
        assignableUsers: [],
      },
    ]);
    setShowStageModal(false);
    setNewStage({ name: '', label: '', type: 'task', positionX: 100, positionY: 100, config: {}, assignableRoles: [], assignableUsers: [] });
  };

  const removeNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEdges((prev) => prev.filter((e) => e.fromStageId !== nodeId && e.toStageId !== nodeId));
    if (selectedNode?.id === nodeId) setSelectedNode(null);
  };

  const startConnection = (nodeId: string) => {
    setConnectingFrom(nodeId);
  };

  const completeConnection = (nodeId: string) => {
    if (!connectingFrom || connectingFrom === nodeId) {
      setConnectingFrom(null);
      return;
    }
    const edgeId = `new_${Date.now()}`;
    setEdges((prev) => [
      ...prev,
      {
        id: edgeId,
        workflowDefinitionId: definition.id || '',
        fromStageId: connectingFrom,
        toStageId: nodeId,
        name: `Transition ${prev.length + 1}`,
        label: `Transition ${prev.length + 1}`,
        conditionExpression: '',
        conditionConfig: {},
        isAutomatic: false,
      },
    ]);
    setConnectingFrom(null);
  };

  const removeEdge = (edgeId: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
    if (selectedEdge?.id === edgeId) setSelectedEdge(null);
  };

  const getNodeById = (nodeId: string) => nodes.find((n) => n.id === nodeId);

  const getStageIcon = (type: string) => {
    const stageType = STAGE_TYPES.find((st) => st.value === type);
    if (!stageType) return <CheckSquare className="w-4 h-4" />;
    const Icon = stageType.icon;
    return <Icon className="w-4 h-4" />;
  };

  const getStageColor = (type: string) => {
    const stageType = STAGE_TYPES.find((st) => st.value === type);
    return stageType?.color || 'bg-gray-500';
  };

  if (isLoading) return <div className="p-8 text-center">{t('common.loading')}</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold">
            {isNew ? t('workflowDesigner.newWorkflow') : definition.name}
          </h1>
          {!isNew && definition.id && (
            <Badge status={existingDef?.status || 'draft'} type="workflow" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Settings className="w-4 h-4" />}
            onClick={() => setShowDefinitionModal(true)}
          >
            {t('common.settings')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setShowStageModal(true)}
          >
            {t('workflowDesigner.addStage')}
          </Button>
          <Button
            size="sm"
            icon={<Save className="w-4 h-4" />}
            onClick={() => saveMutation.mutate()}
            loading={saveMutation.isPending}
          >
            {t('common.save')}
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="flex-1 relative bg-gray-50 bg-grid overflow-hidden"
        onClick={handleCanvasClick}
        style={{
          backgroundImage: 'radial-gradient(circle, #ddd 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
          {edges.map((edge) => {
            const from = getNodeById(edge.fromStageId);
            const to = getNodeById(edge.toStageId);
            if (!from || !to) return null;
            const isSelected = selectedEdge?.id === edge.id;
            return (
              <g key={edge.id}>
                <line
                  x1={from.positionX + 80}
                  y1={from.positionY + 28}
                  x2={to.positionX + 80}
                  y2={to.positionY + 28}
                  stroke={isSelected ? '#2563eb' : '#94a3b8'}
                  strokeWidth={isSelected ? 3 : 2}
                  strokeDasharray={edge.isAutomatic ? '5,5' : undefined}
                  markerEnd="url(#arrowhead)"
                  className="pointer-events-auto cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedEdge(edge);
                    setSelectedNode(null);
                    setNewEdge({
                      name: edge.name,
                      label: edge.label,
                      conditionExpression: edge.conditionExpression,
                      conditionConfig: edge.conditionConfig,
                      isAutomatic: edge.isAutomatic,
                    });
                    setShowTransitionModal(true);
                  }}
                />
                {/* Label */}
                {edge.name && (
                  <foreignObject
                    x={(from.positionX + to.positionX) / 2 + 80}
                    y={(from.positionY + to.positionY) / 2 - 20}
                    width="120"
                    height="20"
                    className="pointer-events-auto"
                  >
                    <div className="text-xs text-gray-500 bg-white px-1 rounded shadow-sm text-center truncate">
                      {edge.name}
                    </div>
                  </foreignObject>
                )}
              </g>
            );
          })}
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
            </marker>
          </defs>
        </svg>

        {/* Nodes */}
        {nodes.map((node) => {
          const isConnecting = connectingFrom === node.id;
          return (
            <div
              key={node.id}
              className={`absolute flex items-center gap-2 px-3 py-2 rounded-lg shadow-md border-2 cursor-pointer transition-colors z-10 ${
                selectedNode?.id === node.id
                  ? 'border-blue-500 bg-blue-50'
                  : isConnecting
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
              style={{ left: node.positionX, top: node.positionY, minWidth: 160 }}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedNode(node);
                setSelectedEdge(null);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setNewStage({
                  name: node.name,
                  label: node.label,
                  type: node.type,
                  config: node.config,
                  assignableRoles: node.assignableRoles,
                  assignableUsers: node.assignableUsers,
                });
                setShowStageModal(true);
              }}
            >
              <div
                className="cursor-grab active:cursor-grabbing"
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
              >
                <GripVertical className="w-4 h-4 text-gray-400" />
              </div>
              <div className={`w-2 h-2 rounded-full ${getStageColor(node.type)}`} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{node.label || node.name}</div>
                <div className="text-xs text-gray-500">{node.type}</div>
              </div>
              <div className="flex gap-1">
                <button
                  className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-blue-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    startConnection(node.id);
                  }}
                  title={t('workflowDesigner.addTransition')}
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeNode(node.id);
                  }}
                  title={t('common.delete')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}

        {/* Connection mode hint */}
        {connectingFrom && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2">
            <ArrowRight className="w-4 h-4" />
            <span>{t('workflowDesigner.clickTargetStage')}</span>
            <button
              className="ml-2 text-white/80 hover:text-white underline text-sm"
              onClick={() => setConnectingFrom(null)}
            >
              {t('common.cancel')}
            </button>
          </div>
        )}
      </div>

      {/* Definition Modal */}
      <Modal isOpen={showDefinitionModal} onClose={() => { if (!isNew) setShowDefinitionModal(false); }} title={t('workflowDesigner.workflowSettings')}>
        <div className="space-y-4">
          <div>
            <label htmlFor="defName" className="block text-sm font-medium mb-1">{t('common.name')}</label>
            <input
              id="defName"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={definition.name}
              onChange={(e) => setDefinition((prev) => ({ ...prev, name: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="defDescription" className="block text-sm font-medium mb-1">{t('common.description')}</label>
            <textarea
              id="defDescription"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              rows={3}
              value={definition.description || ''}
              onChange={(e) => setDefinition((prev) => ({ ...prev, description: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="defEntityType" className="block text-sm font-medium mb-1">{t('workflowDesigner.entityType')}</label>
            <select
              id="defEntityType"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={definition.entityType}
              onChange={(e) => setDefinition((prev) => ({ ...prev, entityType: e.target.value }))}
            >
              <option value="audit">Audit</option>
              <option value="ncr">NCR</option>
              <option value="capa">CAPA</option>
              <option value="document">Document</option>
              <option value="finding">Finding</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            {!isNew && (
              <Button variant="outline" onClick={() => setShowDefinitionModal(false)}>
                {t('common.cancel')}
              </Button>
            )}
            <Button
              onClick={() => {
                if (isNew) {
                  createDefinitionMutation.mutate();
                } else {
                  setShowDefinitionModal(false);
                }
              }}
              loading={createDefinitionMutation.isPending}
            >
              {isNew ? t('common.create') : t('common.save')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Stage Modal */}
      <Modal isOpen={showStageModal} onClose={() => setShowStageModal(false)} title={selectedNode ? t('workflowDesigner.editStage') : t('workflowDesigner.addStage')}>
        <div className="space-y-4">
          <div>
            <label htmlFor="stageName" className="block text-sm font-medium mb-1">{t('common.name')}</label>
            <input
              id="stageName"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={newStage.name}
              onChange={(e) => setNewStage((prev) => ({ ...prev, name: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="stageLabel" className="block text-sm font-medium mb-1">{t('workflowDesigner.label')}</label>
            <input
              id="stageLabel"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={newStage.label || ''}
              onChange={(e) => setNewStage((prev) => ({ ...prev, label: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('workflowDesigner.stageType')}</label>
            <div className="grid grid-cols-2 gap-2">
              {STAGE_TYPES.map((st) => {
                const Icon = st.icon;
                const isSelected = newStage.type === st.value;
                return (
                  <button
                    key={st.value}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${
                      isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setNewStage((prev) => ({ ...prev, type: st.value }))}
                  >
                    <div className={`w-2 h-2 rounded-full ${st.color}`} />
                    <Icon className="w-4 h-4" />
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowStageModal(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={addNode}>
              {selectedNode ? t('common.save') : t('common.add')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Transition Modal */}
      <Modal isOpen={showTransitionModal} onClose={() => setShowTransitionModal(false)} title={t('workflowDesigner.editTransition')}>
        <div className="space-y-4">
          {selectedEdge && (
            <>
              <div className="text-sm text-gray-500">
                {getNodeById(selectedEdge.fromStageId)?.name} → {getNodeById(selectedEdge.toStageId)?.name}
              </div>
            </>
          )}
          <div>
            <label htmlFor="edgeName" className="block text-sm font-medium mb-1">{t('common.name')}</label>
            <input
              id="edgeName"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={newEdge.name || ''}
              onChange={(e) => {
                setNewEdge((prev) => ({ ...prev, name: e.target.value }));
                if (selectedEdge) {
                  setEdges((prev) => prev.map((ed) => ed.id === selectedEdge.id ? { ...ed, name: e.target.value } : ed));
                }
              }}
            />
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={newEdge.isAutomatic || false}
                onChange={(e) => {
                  setNewEdge((prev) => ({ ...prev, isAutomatic: e.target.checked }));
                  if (selectedEdge) {
                    setEdges((prev) => prev.map((ed) => ed.id === selectedEdge.id ? { ...ed, isAutomatic: e.target.checked } : ed));
                  }
                }}
              />
              {t('workflowDesigner.automaticTransition')}
            </label>
          </div>
          <div className="border-t pt-4">
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
              <GitBranch className="w-4 h-4" />
              {t('workflowDesigner.conditionRouting')}
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="condField" className="block text-xs font-medium mb-1">{t('workflowDesigner.field')}</label>
                <input
                  id="condField"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="e.g. severity"
                  value={(newEdge.conditionConfig?.field as string) || ''}
                  onChange={(e) => {
                    const cfg = { ...newEdge.conditionConfig, field: e.target.value };
                    setNewEdge((prev) => ({ ...prev, conditionConfig: cfg }));
                    if (selectedEdge) {
                      setEdges((prev) => prev.map((ed) => ed.id === selectedEdge.id ? { ...ed, conditionConfig: cfg } : ed));
                    }
                  }}
                />
              </div>
              <div>
                <label htmlFor="condOperator" className="block text-xs font-medium mb-1">{t('workflowDesigner.operator')}</label>
                <select
                  id="condOperator"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={(newEdge.conditionConfig?.operator as string) || 'equals'}
                  onChange={(e) => {
                    const cfg = { ...newEdge.conditionConfig, operator: e.target.value };
                    setNewEdge((prev) => ({ ...prev, conditionConfig: cfg }));
                    if (selectedEdge) {
                      setEdges((prev) => prev.map((ed) => ed.id === selectedEdge.id ? { ...ed, conditionConfig: cfg } : ed));
                    }
                  }}
                >
                  {CONDITION_OPERATORS.map((op) => (
                    <option key={op.value} value={op.value}>{op.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-2">
              <label htmlFor="condValue" className="block text-xs font-medium mb-1">{t('workflowDesigner.value')}</label>
              <input
                id="condValue"
                className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="e.g. critical"
                value={(newEdge.conditionConfig?.value as string) || ''}
                onChange={(e) => {
                  const cfg = { ...newEdge.conditionConfig, value: e.target.value };
                  setNewEdge((prev) => ({ ...prev, conditionConfig: cfg }));
                  if (selectedEdge) {
                    setEdges((prev) => prev.map((ed) => ed.id === selectedEdge.id ? { ...ed, conditionConfig: cfg } : ed));
                  }
                }}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            {selectedEdge && (
              <Button
                variant="outline"
                className="text-red-500"
                onClick={() => {
                  removeEdge(selectedEdge.id);
                  setShowTransitionModal(false);
                }}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                {t('common.delete')}
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowTransitionModal(false)}>
              {t('common.close')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Badge({ status, type }: { status: string; type: string }) {
  const colors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    archived: 'bg-yellow-100 text-yellow-800',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
      {status}
    </span>
  );
}
