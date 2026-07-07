import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));

import api from './api';
import { userService } from './user.service';

describe('userService', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('getAll', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [{ id: '1' }] });
    expect(await userService.getAll()).toEqual([{ id: '1' }]);
    expect(api.get).toHaveBeenCalledWith('/users');
  });

  it('getById', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } });
    expect(await userService.getById('1')).toEqual({ id: '1' });
    expect(api.get).toHaveBeenCalledWith('/users/1');
  });

  it('create', async () => {
    const d = { email: 'a@b.com', password: 'p', firstName: 'A', lastName: 'B' };
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await userService.create(d)).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/users', d);
  });

  it('update', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1' } });
    expect(await userService.update('1', { firstName: 'X' })).toEqual({ id: '1' });
    expect(api.patch).toHaveBeenCalledWith('/users/1', { firstName: 'X' });
  });

  it('assignRoles', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    await userService.assignRoles('1', ['r1', 'r2']);
    expect(api.post).toHaveBeenCalledWith('/users/1/roles', { roleIds: ['r1', 'r2'] });
  });

  it('removeRole', async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: {} });
    await userService.removeRole('1', 'r1');
    expect(api.delete).toHaveBeenCalledWith('/users/1/roles/r1');
  });

  it('delete', async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: {} });
    await userService.delete('1');
    expect(api.delete).toHaveBeenCalledWith('/users/1');
  });
});
