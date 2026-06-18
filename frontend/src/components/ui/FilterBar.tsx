import { useMemo } from 'react';
import { Filter, X } from 'lucide-react';

export interface FilterField {
  key: string;
  label: string;
  type: 'select' | 'text' | 'date';
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface FilterBarProps {
  fields: FilterField[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

export default function FilterBar({ fields, values, onChange, onClear }: FilterBarProps) {
  const hasAny = useMemo(() => Object.values(values).some((v) => v), [values]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Filter className="h-4 w-4 text-gray-400 shrink-0" />
      {fields.map((field) => {
        if (field.type === 'select') {
          return (
            <select
              key={field.key}
              value={values[field.key] || ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 min-w-[140px]"
            >
              <option value="">{field.label}</option>
              {field.options?.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          );
        }
        if (field.type === 'date') {
          return (
            <input
              key={field.key}
              type="date"
              value={values[field.key] || ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
            />
          );
        }
        return (
          <input
            key={field.key}
            type="text"
            placeholder={field.placeholder || field.label}
            value={values[field.key] || ''}
            onChange={(e) => onChange(field.key, e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 w-40"
          />
        );
      })}
      {hasAny && (
        <button
          onClick={onClear}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 px-2 py-1"
        >
          <X className="h-3.5 w-3.5" /> Clear
        </button>
      )}
    </div>
  );
}
