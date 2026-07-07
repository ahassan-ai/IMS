import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import { Search, Loader2, FileText, AlertTriangle, CheckCircle, BookOpen, File, Shield, Target, FileCheck } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';
import { searchService } from '@/services/search.service';
import type { SearchResult } from '@/types';

const TYPE_ICONS: Record<string, React.ElementType> = {
  audit: FileText,
  finding: AlertTriangle,
  ncr: AlertTriangle,
  capa: CheckCircle,
  document: File,
  risk: Shield,
  opportunity: Target,
  compliance: FileCheck,
  knowledge: BookOpen,
};

const TYPE_COLORS: Record<string, string> = {
  audit: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30',
  finding: 'text-amber-500 bg-amber-100 dark:bg-amber-900/30',
  ncr: 'text-red-500 bg-red-100 dark:bg-red-900/30',
  capa: 'text-green-500 bg-green-100 dark:bg-green-900/30',
  document: 'text-purple-500 bg-purple-100 dark:bg-purple-900/30',
  risk: 'text-orange-500 bg-orange-100 dark:bg-orange-900/30',
  opportunity: 'text-teal-500 bg-teal-100 dark:bg-teal-900/30',
  compliance: 'text-indigo-500 bg-indigo-100 dark:bg-indigo-900/30',
  knowledge: 'text-cyan-500 bg-cyan-100 dark:bg-cyan-900/30',
};

export function SearchBar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { direction } = useUIStore();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    setLoading(true);
    try {
      const res = await searchService.search(q, 'all', 1, 6);
      setSuggestions(res.results);
      setShowDropdown(res.results.length > 0);
    } catch {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (value: string) => {
    setQuery(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(value), 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleSelect = (result: SearchResult) => {
    setShowDropdown(false);
    setQuery('');
    navigate(result.url);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative max-w-md">
      <form onSubmit={handleSubmit}>
        <Search className={clsx('absolute top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400', direction === 'rtl' ? 'right-3' : 'left-3')} />
        <input
          ref={inputRef}
          id="search"
          name="search"
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => { if (suggestions.length > 0) setShowDropdown(true); }}
          placeholder={t('common.search')}
          className={clsx(
            'w-64 lg:w-80 py-2 rounded-lg border border-gray-300 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100',
            direction === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4',
          )}
        />
        {loading && (
          <Loader2 className={clsx('absolute top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gray-400', direction === 'rtl' ? 'left-3' : 'right-3')} />
        )}
      </form>

      {showDropdown && (
        <div ref={dropdownRef} className={clsx('absolute mt-2 w-full bg-white rounded-lg shadow-lg border dark:bg-gray-900 dark:border-gray-800 z-50 overflow-hidden', direction === 'rtl' ? 'right-0' : 'left-0')}>
          {suggestions.map((result) => {
            const Icon = TYPE_ICONS[result.type] || FileText;
            const colorClass = TYPE_COLORS[result.type] || 'text-gray-500 bg-gray-100';
            return (
              <button
                key={`${result.type}-${result.id}`}
                onClick={() => handleSelect(result)}
                className={clsx(
                  'w-full px-4 py-3 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b last:border-b-0 dark:border-gray-800',
                  direction === 'rtl' ? 'text-right' : 'text-left',
                )}
              >
                <div className={clsx('p-1.5 rounded-lg shrink-0', colorClass)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {result.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {result.description}
                  </p>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 mt-1 block">
                    {t(`search.types.${result.type}`, result.type)}
                  </span>
                </div>
              </button>
            );
          })}
          <button
            onClick={handleSubmit}
            className="w-full px-4 py-2.5 text-sm font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 border-t dark:border-gray-800"
          >
            {t('search.viewAllResults')}
          </button>
        </div>
      )}
    </div>
  );
}
