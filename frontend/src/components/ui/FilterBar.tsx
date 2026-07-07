import { useMemo, useState, useRef, useEffect } from 'react';
import { Filter, X, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { Select } from './Select';

export interface SelectOption {
  value: string;
  label: string;
}

export interface FilterField {
  key: string;
  label: string;
  type: 'select' | 'multi-select' | 'text' | 'date' | 'date-range' | 'number';
  options?: SelectOption[];
  placeholder?: string;
}

interface FilterBarProps {
  fields: FilterField[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

function MultiSelect({
  options,
  values,
  onChange,
  label,
}: {
  options: SelectOption[];
  values: string[];
  onChange: (vals: string[]) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (val: string) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      onChange([...values, val]);
    }
  };

  const displayText = values.length === 0 ? label : `${values.length} selected`;

  return (
    <div ref={ref} className="relative min-w-[140px]">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
      >
        <span className={clsx(values.length === 0 && 'text-gray-400')}>{displayText}</span>
        <ChevronDown className={clsx('h-3.5 w-3.5 text-gray-400 transition-transform duration-200', 'ltr:ml-2 rtl:mr-2', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg dark:bg-gray-900 dark:border-gray-700 max-h-60 overflow-y-auto">
          {options?.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
            >
              <input
                type="checkbox"
                name={opt.value}
                checked={values.includes(opt.value)}
                onChange={() => toggle(opt.value)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              {opt.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FilterBar({ fields, values, onChange, onClear }: FilterBarProps) {
  const hasAny = useMemo(() => Object.values(values).some((v) => v), [values]);

  const handleMultiChange = (key: string, vals: string[]) => {
    onChange(key, vals.join(','));
  };

  const getMultiValues = (key: string): string[] => {
    const v = values[key];
    if (!v) return [];
    return v.split(',').filter(Boolean);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Filter className="h-4 w-4 text-gray-400 shrink-0" />
      {fields.map((field) => {
        if (field.type === 'select') {
          return (
            <Select
              key={field.key}
              value={values[field.key] || ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              options={field.options || []}
              placeholder={field.label}
              className="min-w-[140px]"
            />
          );
        }
        if (field.type === 'multi-select') {
          return (
            <MultiSelect
              key={field.key}
              options={field.options || []}
              values={getMultiValues(field.key)}
              onChange={(vals) => handleMultiChange(field.key, vals)}
              label={field.label}
            />
          );
        }
        if (field.type === 'date-range') {
          const startKey = `${field.key}From`;
          const endKey = `${field.key}To`;
          return (
            <div key={field.key} className="flex items-center gap-1">
              <input
                type="date"
                name={startKey}
                value={values[startKey] || ''}
                onChange={(e) => onChange(startKey, e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                placeholder={`${field.label} From`}
              />
              <span className="text-gray-400 text-xs">-</span>
              <input
                type="date"
                name={endKey}
                value={values[endKey] || ''}
                onChange={(e) => onChange(endKey, e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                placeholder={`${field.label} To`}
              />
            </div>
          );
        }
        if (field.type === 'date') {
          return (
            <input
              key={field.key}
              name={field.key}
              type="date"
              value={values[field.key] || ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
            />
          );
        }
        if (field.type === 'number') {
          return (
            <input
              key={field.key}
              name={field.key}
              type="number"
              placeholder={field.placeholder || field.label}
              value={values[field.key] || ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 w-32"
            />
          );
        }
        return (
          <input
            key={field.key}
            name={field.key}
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
