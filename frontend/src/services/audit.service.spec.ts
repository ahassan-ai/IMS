import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { auditService } from './audit.service';

describe('auditService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => {
    vi.mocked(api.get).mockResolvedValue({ items: [], total: 0 });
    expect(await auditService.getAll()).toEqual({ items: [], total: 0 });
    expect(api.get).toHaveBeenCalledWith('/audits', { params: undefined });
  });
  it('getById', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } });
    expect(await auditService.getById('1')).toEqual({ id: '1' });
  });
  it('create', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await auditService.create({ title: 'Audit' })).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/audits', { title: 'Audit' });
  });
  it('update', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1' } });
    expect(await auditService.update('1', { title: 'New' })).toEqual({ id: '1' });
    expect(api.patch).toHaveBeenCalledWith('/audits/1', { title: 'New' });
  });
  it('delete', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await auditService.delete('1');
    expect(api.delete).toHaveBeenCalledWith('/audits/1');
  });
  it('updateStatus', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { status: 'closed' } });
    expect(await auditService.updateStatus('1', 'closed')).toEqual({ status: 'closed' });
    expect(api.patch).toHaveBeenCalledWith('/audits/1/status', { status: 'closed' });
  });
  it('addAuditor', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: {} });
    await auditService.addAuditor('1', 'u1');
    expect(api.post).toHaveBeenCalledWith('/audits/1/auditors', { auditorIds: ['u1'] });
  });
  it('removeAuditor', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await auditService.removeAuditor('1', 'u1');
    expect(api.delete).toHaveBeenCalledWith('/audits/1/auditors/u1');
  });
  it('addAuditee', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: {} });
    await auditService.addAuditee('1', 'u1');
    expect(api.post).toHaveBeenCalledWith('/audits/1/auditees', { auditeeIds: ['u1'] });
  });
  it('removeAuditee', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await auditService.removeAuditee('1', 'u1');
    expect(api.delete).toHaveBeenCalledWith('/audits/1/auditees/u1');
  });
  it('getAgendas', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await auditService.getAgendas('1');
    expect(api.get).toHaveBeenCalledWith('/audits/1/agendas');
  });
  it('addAgenda', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: 'a1' } });
    const d = { activity: 'Opening', time: '09:00' };
    expect(await auditService.addAgenda('1', d)).toEqual({ id: 'a1' });
    expect(api.post).toHaveBeenCalledWith('/audits/1/agendas', d);
  });
  it('updateAgenda', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: {} });
    await auditService.updateAgenda('1', 'a1', { activity: 'Closing' });
    expect(api.patch).toHaveBeenCalledWith('/audits/1/agendas/a1', { activity: 'Closing' });
  });
  it('removeAgenda', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await auditService.removeAgenda('1', 'a1');
    expect(api.delete).toHaveBeenCalledWith('/audits/1/agendas/a1');
  });
  it('addActivityLog', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: {} });
    await auditService.addActivityLog('1', { action: 'started', description: 'Audit began' });
    expect(api.post).toHaveBeenCalledWith('/audits/1/activity-logs', { action: 'started', description: 'Audit began' });
  });
});
