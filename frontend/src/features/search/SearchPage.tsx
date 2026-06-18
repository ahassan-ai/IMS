import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  Search, FileText, AlertTriangle, CheckCircle, BookOpen,
  File, Shield, Target, FileCheck, Loader2, ChevronRight, ArrowUpDown,
} from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';
import { searchService } from '@/services/search.service';
import type { SearchResult, SearchResponse } from '@/types';

const TYPE_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  audit: { label: 'Audits', icon: FileText, color: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30' },
  finding: { label: 'Findings', icon: AlertTriangle, color: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30' },
  ncr: { label: 'NCRs', icon: AlertTriangle, color: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30' },
  capa: { label: 'CAPAs', icon: CheckCircle, color: 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30' },
  document: { label: 'Documents', icon: File, color: 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30' },
  risk: { label: 'Risks', icon: Shield, color: 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/30' },
  opportunity: { label: 'Opportunities', icon: Target, color: 'text-teal-600 bg-teal-100 dark:text-teal-400 dark:bg-teal-900/30' },
  compliance: { label: 'Compliance', icon: FileCheck, color: 'text-indigo-600 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900/30' },
  knowledge: { label: 'Knowledge', icon: BookOpen, color: 'text-cyan-600 bg-cyan-100 dark:text-cyan-400 dark:bg-cyan-900/30' },
};

const ALL_TYPES = Object.keys(TYPE_CONFIG);

export default function SearchPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { direction } = useUIStore();
  const [searchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [sortBy, setSortBy] = useState<'score' | 'date'>('score');
  const [page, setPage] = useState(1);
  const [semanticEnabled, setSemanticEnabled] = useState(false);

  const currentResults = activeTab === 'all'
    ? (results?.results || [])
    : (results?.groupedResults?.[activeTab] || []);

  const fetchResults = useCallback(async (q: string, p: number) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const res = semanticEnabled
        ? await searchService.semanticSearch(q, p, 20)
        : await searchService.search(q, activeTab === 'all' ? undefined : activeTab, p, 20);
      setResults(res);
    } catch {
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, [activeTab, semanticEnabled]);

  useEffect(() => {
    setPage(1);
    fetchResults(query, 1);
  }, [query, activeTab, fetchResults]);

  const sortedResults = [...currentResults].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime();
    }
    return b.score - a.score;
  });

  const typeCounts: Record<string, number> = {};
  if (results?.groupedResults) {
    for (const [type, items] of Object.entries(results.groupedResults)) {
      typeCounts[type] = items.length;
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-2xl">
          <Search className={clsx('absolute top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400', direction === 'rtl' ? 'right-4' : 'left-4')} />
          <input
            type="text"
            defaultValue={query}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                navigate(`/search?q=${encodeURIComponent(e.currentTarget.value)}`);
              }
            }}
            placeholder={t('common.search')}
            className={clsx(
              'w-full py-3 rounded-xl border border-gray-300 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100',
              direction === 'rtl' ? 'pr-12 pl-6' : 'pl-12 pr-6',
            )}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
          <input
            type="checkbox"
            checked={semanticEnabled}
            onChange={(e) => setSemanticEnabled(e.target.checked)}
            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          {t('search.aiSearch')}
        </label>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
        </div>
      )}

      {!loading && results && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {results.total > 0
                ? t('search.foundResults', { count: results.total })
                : t('search.noResults')}
            </p>

            {results.total > 1 && (
              <button
                onClick={() => setSortBy(sortBy === 'score' ? 'date' : 'score')}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <ArrowUpDown className="h-4 w-4" />
                {sortBy === 'score' ? t('search.sortByDate') : t('search.sortByRelevance')}
              </button>
            )}
          </div>

          <div className="flex gap-2 flex-wrap border-b dark:border-gray-800 pb-3">
            <button
              onClick={() => setActiveTab('all')}
              className={clsx(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                activeTab === 'all'
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
              )}
            >
              {t('search.all')} ({results.total})
            </button>
            {ALL_TYPES.filter(t => typeCounts[t]).map((type) => {
              const config = TYPE_CONFIG[type];
              const Icon = config.icon;
              return (
                <button
                  key={type}
                  onClick={() => setActiveTab(type)}
                  className={clsx(
                    'px-4 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5',
                    activeTab === type
                      ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                      : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t(`search.types.${type}`, config.label)} ({typeCounts[type]})
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {sortedResults.length === 0 && (
              <div className="text-center py-16">
                <Search className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-500 dark:text-gray-400">{t('search.noResults')}</p>
              </div>
            )}

            {sortedResults.map((result) => {
              const config = TYPE_CONFIG[result.type] || TYPE_CONFIG.document;
              const Icon = config.icon;
              return (
                <button
                  key={`${result.type}-${result.id}`}
                  onClick={() => navigate(result.url)}
                  className={clsx(
                    'w-full flex items-start gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left',
                    direction === 'rtl' ? 'text-right' : 'text-left',
                  )}
                >
                  <div className={clsx('p-2 rounded-lg shrink-0', config.color)}>
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
                        {t(`search.types.${result.type}`, config.label)}
                      </span>
                      <span className="text-[10px] text-gray-300 dark:text-gray-600">·</span>
                      <span className="text-[10px] text-gray-400">
                        {Math.round(result.score * 100)}% {t('search.relevance')}
                      </span>
                    </div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                      {result.title}
                    </h3>
                    {result.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                        {result.description}
                      </p>
                    )}
                    {result.updatedAt && (
                      <p className="text-[10px] text-gray-400 mt-1.5">
                        {new Date(result.updatedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <ChevronRight className={clsx('h-5 w-5 text-gray-300 shrink-0 mt-1', direction === 'rtl' && 'rotate-180')} />
                </button>
              );
            })}
          </div>

          {results.total > results.limit && (
            <div className="flex justify-center gap-2 pt-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t('common.previous')}
              </button>
              <span className="px-4 py-2 text-sm text-gray-500">
                {page} / {Math.ceil(results.total / results.limit)}
              </span>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={page >= Math.ceil(results.total / results.limit)}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t('common.next')}
              </button>
            </div>
          )}
        </>
      )}

      {!loading && !results && query && (
        <div className="text-center py-20">
          <Search className="h-16 w-16 mx-auto text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">{t('common.errorOccurred')}</p>
        </div>
      )}

      {!query && (
        <div className="text-center py-20">
          <Search className="h-16 w-16 mx-auto text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-lg font-medium text-gray-400 dark:text-gray-500 mb-2">
            {t('search.enterQuery')}
          </p>
          <p className="text-sm text-gray-400">{t('search.enterQueryHint')}</p>
        </div>
      )}
    </div>
  );
}
