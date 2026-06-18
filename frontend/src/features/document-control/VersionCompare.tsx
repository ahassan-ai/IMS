import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

const oldContent = `1.0 Purpose\nThis manual defines the quality management system.\n\n2.0 Scope\nApplies to all processes.`;
const newContent = `1.0 Purpose\nThis manual defines the integrated management system.\n\n2.0 Scope\nApplies to all processes and departments.\n\n2.1 Exclusions\nNo exclusions apply.`;

export default function VersionCompare() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const oldLines = oldContent.split('\n');
  const newLines = newContent.split('\n');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(-1)} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold">{t('document.versionCompare')}</h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">{t('document.oldVersion')} (v2)</h3>
          </div>
          <pre className="text-sm text-gray-600 dark:text-gray-400 font-mono whitespace-pre-wrap">
            {oldLines.map((line, i) => (
              <div key={i} className={clsx('py-1 px-2 -mx-2', i === 1 && 'bg-critical-50 dark:bg-critical-900/20 line-through')}>{line}</div>
            ))}
          </pre>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">{t('document.newVersion')} (v3)</h3>
          </div>
          <pre className="text-sm text-gray-600 dark:text-gray-400 font-mono whitespace-pre-wrap">
            {newLines.map((line, i) => (
              <div key={i} className={clsx('py-1 px-2 -mx-2', (i === 1 || i > 4) && 'bg-ok-50 dark:bg-ok-900/20')}>{line}</div>
            ))}
          </pre>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">{t('document.changes')}</h3>
        <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
          <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-ok-500" /> Updated scope to integrated management system</li>
          <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-ok-500" /> Added exclusions section</li>
          <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-critical-500" /> Removed old QMS-only reference</li>
        </ul>
      </div>
    </div>
  );
}
