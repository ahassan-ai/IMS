import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { workflowDesignerService } from './workflow-designer.service';

describe('workflowDesignerService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAllDefinitions', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await workflowDesignerService.getAllDefinitions(); expect(api.get).toHaveBeenCalledWith('/workflows/definitions', { params: undefined }); });
  it('getDefinitionById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await workflowDesignerService.getDefinitionById('1')).toEqual({ id: '1' }); });
  it('createDefinition', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await workflowDesignerService.createDefinition({})).toEqual({ id: '1' }); });
  it('updateDefinition', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await workflowDesignerService.updateDefinition('1', {}); });
  it('publishDefinition', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await workflowDesignerService.publishDefinition('1'); expect(api.post).toHaveBeenCalledWith('/workflows/definitions/1/publish'); });
  it('deleteDefinition', async () => { vi.mocked(api.delete).mockResolvedValue({}); await workflowDesignerService.deleteDefinition('1'); });
  it('saveWorkflow', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await workflowDesignerService.saveWorkflow({ definition: {}, stages: [], transitions: [] }); expect(api.post).toHaveBeenCalledWith('/workflows/save', { definition: {}, stages: [], transitions: [] }); });
  it('startInstance', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: 'i1' } }); await workflowDesignerService.startInstance({ workflowDefinitionId: 'w1', entityType: 'document', entityId: 'd1' }); expect(api.post).toHaveBeenCalledWith('/workflows/instances', { workflowDefinitionId: 'w1', entityType: 'document', entityId: 'd1' }); });
  it('getInstanceById', async () => { vi.mocked(api.get).mockResolvedValue({ data: {} }); await workflowDesignerService.getInstanceById('i1'); expect(api.get).toHaveBeenCalledWith('/workflows/instances/i1'); });
  it('getInstancesByEntity', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await workflowDesignerService.getInstancesByEntity('document', 'd1'); expect(api.get).toHaveBeenCalledWith('/workflows/instances/entity/document/d1'); });
  it('getAllInstances', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await workflowDesignerService.getAllInstances(); });
  it('executeTransition', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await workflowDesignerService.executeTransition('i1', { transitionId: 't1' }); expect(api.post).toHaveBeenCalledWith('/workflows/instances/i1/transition', { transitionId: 't1' }); });
  it('terminateInstance', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await workflowDesignerService.terminateInstance('i1', 'no longer needed'); expect(api.post).toHaveBeenCalledWith('/workflows/instances/i1/terminate', { reason: 'no longer needed' }); });
  it('getInstanceHistory', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await workflowDesignerService.getInstanceHistory('i1'); expect(api.get).toHaveBeenCalledWith('/workflows/instances/i1/history'); });
});
