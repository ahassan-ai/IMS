import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { isoStandardService } from './iso-standard.service';

describe('isoStandardService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await isoStandardService.getAll(); expect(api.get).toHaveBeenCalledWith('/iso-standards', { params: undefined }); });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await isoStandardService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await isoStandardService.create({ title: 'ISO 9001' })).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await isoStandardService.update('1', {}); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await isoStandardService.delete('1'); });
  it('getAllClauses', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await isoStandardService.getAllClauses(); expect(api.get).toHaveBeenCalledWith('/iso-standards/clauses/all', { params: undefined }); });
  it('addClause', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: 'c1' } }); expect(await isoStandardService.addClause('1', { title: 'Clause 4' })).toEqual({ id: 'c1' }); expect(api.post).toHaveBeenCalledWith('/iso-standards/1/clauses', { title: 'Clause 4' }); });
  it('updateClause', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await isoStandardService.updateClause('c1', {}); });
  it('deleteClause', async () => { vi.mocked(api.delete).mockResolvedValue({}); await isoStandardService.deleteClause('c1'); });
  it('duplicateClause', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: 'c2' } }); expect(await isoStandardService.duplicateClause('c1')).toEqual({ id: 'c2' }); expect(api.post).toHaveBeenCalledWith('/iso-standards/clauses/c1/duplicate'); });
  it('getClauseTree', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await isoStandardService.getClauseTree('1'); expect(api.get).toHaveBeenCalledWith('/iso-standards/1/clause-tree'); });
});
