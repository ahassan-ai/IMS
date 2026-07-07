import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { Suggestion } from '@/types';
import { suggestionService } from '@/services/suggestion.service';

export default function SuggestionDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      suggestionService.getById(id).then(setSuggestion).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !suggestion) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('suggestion.suggestionNumber')} value={suggestion.suggestionNumber} />
          <Card title={t('common.title')} value={suggestion.title} />
          <Card title={t('suggestion.category')} value={suggestion.category ? <Badge variant="info">{suggestion.category}</Badge> : '-'} />
          <Card title={t('suggestion.impact')} value={suggestion.impact ? <Badge variant={suggestion.impact === 'high' ? 'success' : suggestion.impact === 'medium' ? 'warning' : 'info'}>{suggestion.impact}</Badge> : '-'} />
          <Card title={t('common.status')} value={<StatusBadge status={suggestion.status} type="suggestion" />} />
        </div>
        <Card title={t('suggestion.description')}>
          <p className="text-gray-600 dark:text-gray-400">{suggestion.description}</p>
        </Card>
      </div>
    )},
    { id: 'review', label: t('suggestion.review'), content: (
      <div className="space-y-3">
        {!suggestion.reviewedBy && !suggestion.reviewNotes && !suggestion.reviewDate ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 space-y-2">
            {suggestion.reviewNotes && <p className="text-gray-600 dark:text-gray-400">{suggestion.reviewNotes}</p>}
            <div className="flex gap-4 text-sm text-gray-500">
              <span>{t('suggestion.reviewedBy')}: {suggestion.reviewedBy?.fullName || suggestion.reviewedById || '-'}</span>
              {suggestion.reviewDate && <span>{new Date(suggestion.reviewDate).toLocaleDateString()}</span>}
            </div>
          </div>
        )}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/suggestions')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{suggestion.title}</h1>
        </div>
        <Button onClick={() => navigate(`/suggestions/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
