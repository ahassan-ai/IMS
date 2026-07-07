import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { checklistService } from './checklist.service';

describe('checklistService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAllTemplates', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await checklistService.getAllTemplates(); expect(api.get).toHaveBeenCalledWith('/checklists/templates', { params: undefined }); });
  it('getTemplateById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await checklistService.getTemplateById('1')).toEqual({ id: '1' }); });
  it('createTemplate', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await checklistService.createTemplate({ name: 'Tpl' })).toEqual({ id: '1' }); });
  it('updateTemplate', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await checklistService.updateTemplate('1', {}); });
  it('deleteTemplate', async () => { vi.mocked(api.delete).mockResolvedValue({}); await checklistService.deleteTemplate('1'); });
  it('getResponses', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await checklistService.getResponses('1'); expect(api.get).toHaveBeenCalledWith('/checklists/audits/1/responses'); });
  it('submitResponse', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: 'r1' } }); expect(await checklistService.submitResponse({ checklistId: 'c1' })).toEqual({ id: 'r1' }); });
  it('submitBulkResponses', async () => { vi.mocked(api.post).mockResolvedValue({ data: [] }); await checklistService.submitBulkResponses([{ checklistId: 'c1' }]); expect(api.post).toHaveBeenCalledWith('/checklists/responses/bulk', [{ checklistId: 'c1' }]); });
});
