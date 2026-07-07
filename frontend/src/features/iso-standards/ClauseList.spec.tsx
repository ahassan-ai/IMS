import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ClauseList from './ClauseList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { isoStandardService: mockService, mockClauses, mockStandards } = vi.hoisted(() => {
  const clauses = {
    data: [
      { id: '1', standardId: 's1', clauseNumber: '4.1', title: 'Context of the organization', description: 'Test', parentId: null },
      { id: '2', standardId: 's1', clauseNumber: '4.2', title: 'Understanding needs', description: 'Desc', parentId: '1' },
    ],
    total: 2,
    totalPages: 1,
  };
  const standards = [
    { id: 's1', name: 'ISO 9001:2015', code: 'ISO9001', version: '2015', status: 'published' },
    { id: 's2', name: 'ISO 14001:2015', code: 'ISO14001', version: '2015', status: 'draft' },
  ];
  return {
    mockClauses: clauses,
    mockStandards: standards,
    isoStandardService: {
      getAllStandards: vi.fn().mockResolvedValue(standards),
      getAllClauses: vi.fn().mockResolvedValue(clauses),
      deleteClause: vi.fn().mockResolvedValue({}),
      duplicateClause: vi.fn().mockResolvedValue({ id: '3' }),
      addClause: vi.fn().mockResolvedValue({ id: '4' }),
      updateClause: vi.fn().mockResolvedValue({ id: '2' }),
      getClauseTree: vi.fn().mockResolvedValue([]),
    },
  };
});

vi.mock('@/services/iso-standard.service', () => ({
  isoStandardService: mockService,
}));

vi.mock('@/services/clause.service', () => ({
  clauseService: {
    getAll: vi.fn().mockResolvedValue({ data: mockClauses.data, meta: { total: 2, totalPages: 1 } }),
    getTree: vi.fn().mockResolvedValue([]),
    delete: vi.fn().mockResolvedValue({}),
    duplicate: vi.fn().mockResolvedValue({ id: '3' }),
    create: vi.fn().mockResolvedValue({ id: '4' }),
    update: vi.fn().mockResolvedValue({ id: '2' }),
  },
}));

vi.mock('@/hooks/useDebounce', () => ({
  useDebounce: (value: string) => value,
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('ClauseList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render clauses heading', async () => {
    render(<Wrapper><ClauseList /></Wrapper>);
    expect(screen.getByText('isoStandard.clauses')).toBeDefined();
  });

  it('should render add button', async () => {
    render(<Wrapper><ClauseList /></Wrapper>);
    expect(await screen.findByText('common.add')).toBeDefined();
  });

  it('should display clauses in the table', async () => {
    render(<Wrapper><ClauseList /></Wrapper>);
    const clause4_1 = await screen.findAllByText('4.1');
    expect(clause4_1.length).toBeGreaterThan(0);
    const clause4_2 = await screen.findAllByText('4.2');
    expect(clause4_2.length).toBeGreaterThan(0);
  });

  it('should open add modal when clicking add', async () => {
    render(<Wrapper><ClauseList /></Wrapper>);
    fireEvent.click(await screen.findByText('common.add'));
    expect(await screen.findByText('Clause Number')).toBeDefined();
    const parentClauseLabels = await screen.findAllByText('Parent Clause');
    expect(parentClauseLabels.length).toBeGreaterThan(0);
  });

  it('should show standard filter dropdown', async () => {
    render(<Wrapper><ClauseList /></Wrapper>);
    expect(await screen.findByText('common.all')).toBeDefined();
  });
});
