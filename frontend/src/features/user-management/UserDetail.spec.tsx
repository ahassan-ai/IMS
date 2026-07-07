import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/user.service', () => ({
  userService: {
    getById: vi.fn().mockResolvedValue({ id: '123', firstName: 'John', lastName: 'Doe', email: 'john@test.com', isActive: true, roles: [] }),
    assignRoles: vi.fn(),
    removeRole: vi.fn(),
  },
}));
vi.mock('@/services/role.service', () => ({
  roleService: { getAll: vi.fn().mockResolvedValue([]) },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import UserDetail from './UserDetail';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/users/123']}>
      <Routes>
        <Route path="/users/:id" element={<UserDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('UserDetail', () => {
  it('renders user name', async () => {
    renderPage();
    expect(await screen.findByText('John Doe')).toBeInTheDocument();
  });

  it('renders back button', async () => {
    renderPage();
    expect(await screen.findByText('common.back')).toBeInTheDocument();
  });

  it('renders user email', async () => {
    renderPage();
    expect(await screen.findByText('john@test.com')).toBeInTheDocument();
  });
});
