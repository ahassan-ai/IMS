import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Save, Camera, Mic, File } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import type { ChecklistQuestion } from '@/types';
import { checklistService } from '@/services/checklist.service';

interface QuestionWithSection extends Omit<ChecklistQuestion, 'section'> {
  section: string;
}

export default function ChecklistExecution() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const auditId = searchParams.get('auditId');
  const [questions, setQuestions] = useState<QuestionWithSection[]>([]);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [compliance, setCompliance] = useState<Record<string, 'conformity' | 'non_conformity' | 'not_applicable' | 'observation'>>({});
  const [files, setFiles] = useState<Record<string, File[]>>({});

  useEffect(() => {
    if (id) {
      checklistService.getTemplateById(id).then((template) => {
        const qs = (template.sections || []).flatMap((s) =>
          (s.questions || []).map((q) => ({ ...q, section: s.title }))
        );
        setQuestions(qs);
      });
    }
  }, [id]);

  const handleSave = async () => {
    if (!auditId) {
      toast.error(t('error.saveFailed'));
      return;
    }
    const data = questions.map((q) => ({
      questionId: q.id,
      auditId,
      response: responses[q.id] || '',
      compliance: compliance[q.id] || null,
    }));
    try {
      await checklistService.submitBulkResponses(data);
      toast.success(t('common.success'));
      navigate('/checklists');
    } catch {
      toast.error(t('error.saveFailed'));
    }
  };

  const handleEvidenceUpload = (questionId: string, file: File) => {
    setFiles((prev) => ({ ...prev, [questionId]: [...(prev[questionId] || []), file] }));
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/checklists')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{t('checklist.executeChecklist')}</h1>
        </div>
        <Button onClick={handleSave} icon={<Save className="h-4 w-4" />}>{t('common.submit')}</Button>
      </div>

      <div className="space-y-4">
        {questions.map((q) => (
          <div key={q.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">{q.section}</p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{q.questionText}</p>
              </div>
              {q.evidenceRequired && <span className="text-xs text-critical-500 ml-2">*{t('checklist.evidenceRequired')}</span>}
            </div>

            {q.questionType === 'yes_no' ? (
              <div className="flex gap-3">
                {(['conformity', 'non_conformity', 'not_applicable', 'observation'] as const).map((opt) => (
                  <button key={opt} onClick={() => setCompliance({...compliance, [q.id]: opt})}
                    className={clsx('px-4 py-2 rounded-lg text-sm font-medium border transition-colors',
                      compliance[q.id] === opt ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400'
                    )}>
                    {t(`checklist.${opt}`)}
                  </button>
                ))}
              </div>
            ) : (
              <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={3}
                value={responses[q.id] || ''} onChange={(e) => setResponses({...responses, [q.id]: e.target.value})}
                placeholder={t('checklist.response')} />
            )}

            {q.evidenceRequired && (
              <div className="flex gap-2 mt-3">
                <input type="file" className="hidden" id={`file-${q.id}`} onChange={(e) => e.target.files?.[0] && handleEvidenceUpload(q.id, e.target.files[0])} accept="image/*,audio/*,.pdf,.doc,.docx" />
                <label htmlFor={`file-${q.id}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 cursor-pointer">
                  <Camera className="h-4 w-4" /> {t('checklist.photo')}
                </label>
                <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400">
                  <Mic className="h-4 w-4" /> {t('checklist.voice')}
                </button>
                <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400">
                  <File className="h-4 w-4" /> {t('checklist.document')}
                </button>
                {files[q.id]?.length > 0 && <span className="text-xs text-gray-500 self-center">{files[q.id].length} file(s)</span>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
