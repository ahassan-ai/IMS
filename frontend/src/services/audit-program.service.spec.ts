import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { auditProgramService } from './audit-program.service';

describe('auditProgramService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await auditProgramService.getAll({ year: '2026' });
    expect(api.get).toHaveBeenCalledWith('/audit-programs', { params: { year: '2026' } });
  });
  it('getById', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } });
    expect(await auditProgramService.getById('1')).toEqual({ id: '1' });
  });
  it('create', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await auditProgramService.create({ name: 'Program' })).toEqual({ id: '1' });
  });
  it('update', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: {} });
    await auditProgramService.update('1', { name: 'New' });
    expect(api.patch).toHaveBeenCalledWith('/audit-programs/1', { name: 'New' });
  });
  it('delete', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await auditProgramService.delete('1');
  });
  it('generateSchedule', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: {} });
    await auditProgramService.generateSchedule('1');
    expect(api.post).toHaveBeenCalledWith('/audit-programs/1/generate-schedule');
  });
  it('getMatrix', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: {} });
    await auditProgramService.getMatrix('1');
    expect(api.get).toHaveBeenCalledWith('/audit-programs/1/matrix');
  });
  it('getResourceReport', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: {} });
    await auditProgramService.getResourceReport('1');
    expect(api.get).toHaveBeenCalledWith('/audit-programs/1/resource-report');
  });
});
