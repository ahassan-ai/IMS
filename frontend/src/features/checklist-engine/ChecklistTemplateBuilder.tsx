import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Plus, Trash2, Save, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { checklistService } from '@/services/checklist.service';
import { isoStandardService, type IsoStandard } from '@/services/iso-standard.service';

interface Question {
  id: string;
  questionText: string;
  questionType: string;
  evidenceRequired: boolean;
  sortOrder?: number;
  sectionId?: string;
  options?: string[];
  evidenceTypes?: string[];
  isRequired?: boolean;
  guidanceText?: string;
  responseType?: string;
  clauseId?: string;
}

interface Section {
  id: string;
  title: string;
  questions: Question[];
  templateId?: string;
  sortOrder?: number;
  description?: string;
}

export default function ChecklistTemplateBuilder() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [standardId, setStandardId] = useState('');
  const [sections, setSections] = useState<Section[]>([]);
  const [standards, setStandards] = useState<IsoStandard[]>([]);

  useEffect(() => {
    isoStandardService.getAllStandards().then((r) => setStandards(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (id) {
      checklistService.getTemplateById(id).then((template) => {
        setName(template.name);
        setDescription(template.description || '');
        setStandardId(template.standardId || '');
        setSections(template.sections || []);
      });
    } else {
      setName('');
      setDescription('');
      setStandardId('');
      setSections([]);
    }
  }, [id]);

  const addSection = () => {
    setSections([...sections, { id: Date.now().toString(), title: '', questions: [] }]);
  };

  const addQuestion = (sectionId: string) => {
    setSections(sections.map(s => s.id === sectionId ? {
      ...s, questions: [...s.questions, { id: Date.now().toString(), questionText: '', questionType: 'yes_no', evidenceRequired: false }]
    } : s));
  };

  const handleSave = async () => {
    try {
      const cleanSections = sections.map((s) => ({
        title: s.title,
        description: s.description,
        sortOrder: s.sortOrder,
        questions: s.questions.map((q) => ({
          questionText: q.questionText,
          questionType: q.questionType,
          evidenceRequired: q.evidenceRequired,
          guidanceText: q.guidanceText,
          responseType: q.responseType,
          clauseId: q.clauseId,
          sortOrder: q.sortOrder,
        })),
      }));
      const payload: Record<string, unknown> = { name, description: description || undefined, standardId: standardId || undefined, sections: cleanSections };
      if (id) {
        await checklistService.updateTemplate(id, payload);
      } else {
        await checklistService.createTemplate(payload);
      }
      toast.success(t('common.success'));
      navigate('/checklists');
    } catch {
      toast.error(t('error.generic'));
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/checklists')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{id ? t('checklist.editTemplate') : t('checklist.newTemplate')}</h1>
        </div>
        <Button onClick={handleSave} icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <Input label={t('checklist.templateName')} required placeholder="e.g. ISO 9001:2015 Full Checklist" value={name} onChange={(e) => setName(e.target.value)} />
        <div>
          <label htmlFor="templateDescription" className="block text-sm font-medium mb-1">{t('checklist.templateDescription')}</label>
          <textarea id="templateDescription" name="templateDescription" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <Select label={t('checklist.standard')} value={standardId} onChange={(e) => setStandardId(e.target.value)} options={[{ value: '', label: t('common.none') }, ...standards.map(s => ({ value: s.id, label: `${s.code} ${s.version}` }))]} />
      </div>

      <div className="space-y-4">
        {sections.map((section, sIdx) => (
          <div key={section.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <GripVertical className="h-5 w-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-500">{t('checklist.section')} {sIdx + 1}</span>
              <input id={`section-${section.id}-title`} name={`section-${section.id}-title`} className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100" value={section.title} onChange={(e) => setSections(sections.map(s => s.id === section.id ? { ...s, title: e.target.value } : s))} placeholder={t('checklist.section')} />
              <button onClick={() => setSections(sections.filter(s => s.id !== section.id))} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>

            <div className="ml-8 space-y-3">
              {section.questions.map((q, qIdx) => (
                <div key={q.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                  <GripVertical className="h-4 w-4 text-gray-400 mt-2" />
                  <span className="text-xs text-gray-400 mt-2">{qIdx + 1}.</span>
                  <div className="flex-1 space-y-2">
                    <input id={`question-${q.id}-text`} name={`question-${q.id}-text`} className="w-full px-2 py-1 rounded border border-gray-300 text-sm dark:bg-gray-900 dark:border-gray-600" value={q.questionText} onChange={(e) => setSections(sections.map(s => s.id === section.id ? { ...s, questions: s.questions.map(qq => qq.id === q.id ? { ...qq, questionText: e.target.value } : qq) } : s))} placeholder={t('checklist.question')} />
                    <div className="flex gap-3">
                      <select id={`question-${q.id}-type`} name={`question-${q.id}-type`} className="px-2 py-1 rounded border border-gray-300 text-sm dark:bg-gray-900 dark:border-gray-600" value={q.questionType} onChange={(e) => setSections(sections.map(s => s.id === section.id ? { ...s, questions: s.questions.map(qq => qq.id === q.id ? { ...qq, questionType: e.target.value } : qq) } : s))}>
                        <option value="yes_no">{t('checklist.yesNo')}</option>
                        <option value="text">{t('checklist.text')}</option>
                        <option value="numeric">{t('checklist.numeric')}</option>
                        <option value="multiple_choice">{t('checklist.multipleChoice')}</option>
                      </select>
                      <label className="flex items-center gap-1 text-sm text-gray-600">
                        <input id={`question-${q.id}-evidence`} name={`question-${q.id}-evidence`} type="checkbox" checked={q.evidenceRequired} onChange={(e) => setSections(sections.map(s => s.id === section.id ? { ...s, questions: s.questions.map(qq => qq.id === q.id ? { ...qq, evidenceRequired: e.target.checked } : qq) } : s))} className="rounded border-gray-300" />
                        {t('checklist.evidenceRequired')}
                      </label>
                    </div>
                  </div>
                  <button onClick={() => setSections(sections.map(s => s.id === section.id ? { ...s, questions: s.questions.filter(qq => qq.id !== q.id) } : s))} className="p-1 text-gray-400 hover:text-critical-600 mt-2"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => addQuestion(section.id)} icon={<Plus className="h-3 w-3" />}>{t('checklist.addQuestion')}</Button>
            </div>
          </div>
        ))}
        <Button variant="outline" onClick={addSection} icon={<Plus className="h-4 w-4" />}>{t('checklist.addSection')}</Button>
      </div>
    </div>
  );
}
