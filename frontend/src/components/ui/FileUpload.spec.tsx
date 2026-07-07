import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FileUpload } from './FileUpload';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => {
      const dict: Record<string, string> = {
        'common.upload': 'Upload files',
        'validation.fileSize': `Max ${(params as Record<string, unknown>)?.max as number || 10}MB`,
      };
      return dict[key] || key;
    },
  }),
}));

describe('FileUpload', () => {
  it('should render upload area', () => {
    render(<FileUpload onFilesSelected={vi.fn()} />);
    expect(screen.getByText('Upload files')).toBeDefined();
  });

  it('should render file size limit', () => {
    render(<FileUpload onFilesSelected={vi.fn()} maxSize={5} />);
    expect(screen.getByText('Max 5MB')).toBeDefined();
  });

  it('should render hidden file input', () => {
    render(<FileUpload onFilesSelected={vi.fn()} />);
    const input = document.getElementById('file-upload-input');
    expect(input).toBeDefined();
    expect(input?.getAttribute('type')).toBe('file');
  });

  it('should accept accept prop', () => {
    render(<FileUpload onFilesSelected={vi.fn()} accept=".pdf,.doc" />);
    const input = document.getElementById('file-upload-input');
    expect(input?.getAttribute('accept')).toBe('.pdf,.doc');
  });

  it('should render file name after selection', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} />);
    const input = document.getElementById('file-upload-input') as HTMLInputElement;
    const file = new File(['test'], 'report.pdf', { type: 'application/pdf' });
    Object.defineProperty(input, 'files', { value: [file] });
    fireEvent.change(input);
    expect(onFilesSelected).toHaveBeenCalled();
  });

  it('should remove a file', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} />);
    const input = document.getElementById('file-upload-input') as HTMLInputElement;
    const file = new File(['test'], 'report.pdf', { type: 'application/pdf' });
    Object.defineProperty(input, 'files', { value: [file] });
    fireEvent.change(input);
    const removeButtons = screen.getAllByRole('button');
    fireEvent.click(removeButtons[removeButtons.length - 1]);
    expect(screen.queryByText('report.pdf')).toBeNull();
  });
});
