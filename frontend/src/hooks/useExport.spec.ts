import { renderHook, act } from '@testing-library/react';
import toast from 'react-hot-toast';
import { reportingService } from '@/services/reporting.service';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/reporting.service', () => ({
  reportingService: { downloadReport: vi.fn() },
}));

import { useExport } from './useExport';

describe('useExport', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should start with exporting false', () => {
    const { result } = renderHook(() => useExport());
    expect(result.current.exporting).toBe(false);
  });

  it('should export to PDF', async () => {
    vi.mocked(reportingService.downloadReport).mockResolvedValue(undefined);
    const { result } = renderHook(() => useExport());

    await act(async () => {
      await result.current.exportToPdf('report-1');
    });

    expect(reportingService.downloadReport).toHaveBeenCalledWith('report-1', 'pdf');
    expect(toast.success).toHaveBeenCalledWith('common.success');
  });

  it('should export to Excel', async () => {
    vi.mocked(reportingService.downloadReport).mockResolvedValue(undefined);
    const { result } = renderHook(() => useExport());

    await act(async () => {
      await result.current.exportToExcel('report-1');
    });

    expect(reportingService.downloadReport).toHaveBeenCalledWith('report-1', 'xlsx');
    expect(toast.success).toHaveBeenCalledWith('common.success');
  });

  it('should export in given format', async () => {
    vi.mocked(reportingService.downloadReport).mockResolvedValue(undefined);
    const { result } = renderHook(() => useExport());

    await act(async () => {
      await result.current.exportReport('report-1', 'csv');
    });

    expect(reportingService.downloadReport).toHaveBeenCalledWith('report-1', 'csv');
  });

  it('should handle export errors', async () => {
    vi.mocked(reportingService.downloadReport).mockRejectedValue(new Error('Failed'));
    const { result } = renderHook(() => useExport());

    await act(async () => {
      await result.current.exportToPdf('report-1');
    });

    expect(toast.error).toHaveBeenCalledWith('error.exportFailed');
  });

  it('should set exporting state during export', async () => {
    let resolvePromise: ((value: unknown) => void) | undefined;
    vi.mocked(reportingService.downloadReport).mockReturnValue(new Promise((r) => { resolvePromise = r; }));

    const { result } = renderHook(() => useExport());
    let promise: Promise<void>;
    act(() => { promise = result.current.exportToPdf('report-1'); });

    expect(result.current.exporting).toBe(true);

    await act(async () => { resolvePromise(undefined); });
    await promise!;

    expect(result.current.exporting).toBe(false);
  });
});
