import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/supplier.service', () => ({
  supplierService: { getById: vi.fn().mockResolvedValue({ id: '1', supplierNumber: 'SUP-2026-001', name: 'Acme Corp', nameAr: 'أكسي', contactPerson: 'Jane Smith', email: 'jane@acme.com', phone: '+1234567890', address: '123 Main St', category: 'Raw Materials', status: 'approved', lastScore: 85, evaluations: [{ id: 'e1', totalScore: 85, evaluator: { id: 'u1', fullName: 'John Doe' }, createdAt: '2026-05-01' }], createdAt: '2026-01-15' }) },
}));

import SupplierDetail from './SupplierDetail';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/suppliers/1']}>
      <Routes>
        <Route path="/suppliers/:id" element={<SupplierDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('SupplierDetail', () => {
  it('renders loading state initially', () => {
    renderPage();
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders supplier name after load', async () => {
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Acme Corp', level: 1 })).toBeInTheDocument();
  });

  it('renders back button after load', async () => {
    renderPage();
    expect(await screen.findByText('common.back')).toBeInTheDocument();
  });

  it('renders edit button after load', async () => {
    renderPage();
    expect(await screen.findByText('common.edit')).toBeInTheDocument();
  });

  it('renders supplier number after load', async () => {
    renderPage();
    expect(await screen.findByText('SUP-2026-001')).toBeInTheDocument();
  });
});
