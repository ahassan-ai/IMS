import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { documentService } from '@/services/document.service';
import { clsx } from 'clsx';

interface Version {
  id: string;
  versionNumber: number;
  changeSummary: string | null;
  createdAt: string;
  createdBy?: { id: string; firstName?: string; lastName?: string };
}

export default function VersionCompare() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [versions, setVersions] = useState<Version[]>([]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    documentService.getVersions(id)
      .then((data: Version[]) => setVersions(data))
      .catch(() => setError(t('common.error')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <AlertTriangle className="h-12 w-12 text-red-500" />
        <p className="text-lg font-medium text-gray-900 dark:text-gray-100">{error}</p>
        <Button variant="outline" onClick={() => navigate(-1)}>{t('common.back')}</Button>
      </div>
    );
  }

  if (versions.length < 2) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(-1)} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{t('document.versionCompare')}</h1>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400">{t('common.noData')}</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Need at least 2 versions to compare</p>
        </div>
      </div>
    );
  }

  const oldVersion = versions[versions.length - 1];
  const newVersion = versions[0];

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  const formatUser = (user?: { firstName?: string; lastName?: string }) => {
    if (!user) return 'Unknown';
    return [user.firstName, user.lastName].filter(Boolean).join(' ');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(-1)} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold">{t('document.versionCompare')}</h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">{t('document.oldVersion')} (v{oldVersion.versionNumber})</h3>
            <span className="text-xs text-gray-500">{formatDate(oldVersion.createdAt)}</span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Created by:</span> {formatUser(oldVersion.createdBy)}</p>
            {oldVersion.changeSummary && (
              <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <p className="font-medium text-xs text-gray-500 mb-1">Change summary:</p>
                <p>{oldVersion.changeSummary}</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">{t('document.newVersion')} (v{newVersion.versionNumber})</h3>
            <span className="text-xs text-gray-500">{formatDate(newVersion.createdAt)}</span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Created by:</span> {formatUser(newVersion.createdBy)}</p>
            {newVersion.changeSummary && (
              <div className="mt-2 p-2 bg-ok-50 dark:bg-ok-900/20 rounded">
                <p className="font-medium text-xs text-gray-500 mb-1">Change summary:</p>
                <p>{newVersion.changeSummary}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {newVersion.changeSummary && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">{t('document.changes')}</h3>
          <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
            {newVersion.changeSummary.split('\n').filter(Boolean).map((line, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-ok-500 shrink-0" /> {line}
              </li>
            ))}
          </ul>
          {versions.length > 2 && (
            <div className="mt-4 pt-3 border-t dark:border-gray-800">
              <details className="text-sm">
                <summary className="cursor-pointer text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-medium">
                  {t('common.viewAll')} ({versions.length} versions)
                </summary>
                <ol className="mt-2 space-y-1">
                  {versions.map((v) => (
                    <li key={v.id} className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>v{v.versionNumber} — {formatDate(v.createdAt)}</span>
                      <span className="text-gray-400">{formatUser(v.createdBy)}</span>
                    </li>
                  ))}
                </ol>
              </details>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
