import { useState, useCallback, type DragEvent } from 'react';
import { clsx } from 'clsx';
import { Upload, File, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  className?: string;
}

interface FilePreview {
  file: File;
  preview?: string;
}

export function FileUpload({
  onFilesSelected,
  accept,
  multiple = true,
  maxSize = 10,
  className,
}: FileUploadProps) {
  const { t } = useTranslation();
  const [files, setFiles] = useState<FilePreview[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFiles = useCallback(
    (newFiles: FileList | File[]) => {
      setError(null);
      const valid: FilePreview[] = [];
      for (const file of Array.from(newFiles)) {
        if (file.size > maxSize * 1024 * 1024) {
          setError(t('validation.fileSize', { max: maxSize }));
          continue;
        }
        const preview =
          file.type.startsWith('image/')
            ? URL.createObjectURL(file)
            : undefined;
        valid.push({ file, preview });
      }
      const updated = multiple ? [...files, ...valid] : valid;
      setFiles(updated);
      onFilesSelected(updated.map((f) => f.file));
    },
    [files, maxSize, multiple, onFilesSelected, t]
  );

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index);
    if (files[index].preview) URL.revokeObjectURL(files[index].preview!);
    setFiles(updated);
    onFilesSelected(updated.map((f) => f.file));
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className={clsx('space-y-3', className)}>
      <div
        className={clsx(
          'border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer',
          dragOver
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500'
        )}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-upload-input')?.click()}
      >
        <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('common.upload')}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          {t('validation.fileSize', { max: maxSize })}
        </p>
        <input
          id="file-upload-input"
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={(e) => e.target.files && processFiles(e.target.files)}
        />
      </div>
      {error && <p className="text-sm text-critical-600">{error}</p>}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-800"
            >
              {file.preview ? (
                <img
                  src={file.preview}
                  alt=""
                  className="h-10 w-10 rounded object-cover"
                />
              ) : (
                <File className="h-10 w-10 text-gray-400" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
                  {file.file.name}
                </p>
                <p className="text-xs text-gray-500">
                  {(file.file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                onClick={() => removeFile(idx)}
                className="p-1 text-gray-400 hover:text-critical-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
