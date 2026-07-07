import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, ArrowLeft, Plus, Trash2, GripVertical, Eye, Download, Clock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { advancedReportingService } from '@/services/advanced-reporting.service';

const OPERATORS = [
  { value: 'eq', label: 'Equals' },
  { value: 'neq', label: 'Not equals' },
  { value: 'contains', label: 'Contains' },
  { value: 'gte', label: 'Greater or equal' },
  { value: 'lte', label: 'Less or equal' },
];

export default function ReportBuilder() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [entityType, setEntityType] = useState('audits');
  const [fields, setFields] = useState<{ key: string; label: string }[]>([]);
  const [selectedFields, setSelectedFields] = useState<{ key: string; label: string }[]>([]);
  const [filters, setFilters] = useState<{ field: string; operator: string; value: string }[]>([]);
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [chartType, setChartType] = useState('');
  const [chartXField, setChartXField] = useState('');
  const [chartYField, setChartYField] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: entityTypes } = useQuery({ queryKey: ['report-entity-types'], queryFn: advancedReportingService.getEntityTypes });
  const { data: entityFields } = useQuery({ queryKey: ['report-entity-fields', entityType], queryFn: () => advancedReportingService.getEntityFields(entityType) });
  const { data: existingDef } = useQuery({ queryKey: ['report-definition', id], queryFn: () => advancedReportingService.getDefinition(id!), enabled: isEdit });

  useEffect(() => {
    if (existingDef) {
      setName(existingDef.name);
      setDescription(existingDef.description || '');
      setEntityType(existingDef.entityType);
      setSelectedFields(existingDef.fields.map(f => ({ key: f.key, label: f.label })));
      setFilters(existingDef.filters || []);
      setSortBy(existingDef.sortBy || '');
      setSortOrder(existingDef.sortOrder || 'DESC');
      setChartType(existingDef.chartConfig?.type || '');
      setChartXField(existingDef.chartConfig?.xField || '');
      setChartYField(existingDef.chartConfig?.yField || '');
    }
  }, [existingDef]);

  useEffect(() => {
    if (entityFields && !isEdit) {
      setFields(entityFields);
      setSelectedFields(entityFields.slice(0, 5));
    }
    if (entityFields && isEdit) {
      setFields(entityFields);
    }
  }, [entityFields, isEdit]);

  const toggleField = (field: { key: string; label: string }) => {
    setSelectedFields(prev =>
      prev.find(f => f.key === field.key)
        ? prev.filter(f => f.key !== field.key)
        : [...prev, field],
    );
  };

  const moveField = (index: number, direction: -1 | 1) => {
    const newFields = [...selectedFields];
    const target = index + direction;
    if (target < 0 || target >= newFields.length) return;
    [newFields[index], newFields[target]] = [newFields[target], newFields[index]];
    setSelectedFields(newFields);
  };

  const addFilter = () => setFilters(prev => [...prev, { field: fields[0]?.key || '', operator: 'contains', value: '' }]);
  const removeFilter = (i: number) => setFilters(prev => prev.filter((_, idx) => idx !== i));
  const updateFilter = (i: number, key: string, val: string) => {
    setFilters(prev => prev.map((f, idx) => idx === i ? { ...f, [key]: val } : f));
  };

  const handleSave = async () => {
    if (!name.trim()) { toast.error('Report name is required'); return; }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        entityType,
        fields: selectedFields,
        filters,
        sortBy: sortBy || undefined,
        sortOrder,
        chartConfig: chartType ? { type: chartType, xField: chartXField, yField: chartYField, title: name } : undefined,
      };
      if (isEdit) {
        await advancedReportingService.updateDefinition(id!, payload);
      } else {
        await advancedReportingService.createDefinition(payload);
      }
      toast.success(t('common.success'));
      navigate('/reports/builder');
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/reports/builder')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold dark:text-gray-100">{isEdit ? t('reports.editReport') : t('reports.newReport')}</h1>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label={t('common.name')} required value={name} onChange={e => setName(e.target.value)} placeholder={t('reports.reportNameHint')} />
          <Input label={t('common.description')} value={description} onChange={e => setDescription(e.target.value)} />
        </div>

        <Select label={t('reports.entityType')} value={entityType} onChange={e => setEntityType(e.target.value)}
          options={(entityTypes || []).map(et => ({ value: et, label: et.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) }))} />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('reports.selectFields')}</label>
          <div className="flex flex-wrap gap-2 mb-4">
            {fields.map(f => {
              const selected = selectedFields.find(sf => sf.key === f.key);
              return (
                <button key={f.key} onClick={() => toggleField(f)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                    selected ? 'bg-primary-100 border-primary-300 text-primary-700 dark:bg-primary-900/30 dark:border-primary-700 dark:text-primary-400' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400'
                  }`}>
                  {f.label}
                </button>
              );
            })}
          </div>

          {selectedFields.length > 0 && (
            <div className="border rounded-lg dark:border-gray-800 divide-y dark:divide-gray-800">
              <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase bg-gray-50 dark:bg-gray-800">{t('reports.selectedFields')}</div>
              {selectedFields.map((f, i) => (
                <div key={f.key} className="flex items-center gap-3 px-4 py-2.5">
                  <GripVertical className="h-4 w-4 text-gray-300 cursor-move shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{f.label}</span>
                  <button onClick={() => moveField(i, -1)} disabled={i === 0} className="text-xs px-2 py-1 rounded text-gray-400 hover:text-gray-600 disabled:opacity-30">▲</button>
                  <button onClick={() => moveField(i, 1)} disabled={i === selectedFields.length - 1} className="text-xs px-2 py-1 rounded text-gray-400 hover:text-gray-600 disabled:opacity-30">▼</button>
                  <button onClick={() => toggleField(f)} className="text-gray-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('reports.filters')}</label>
            <Button variant="ghost" size="sm" onClick={addFilter} icon={<Plus className="h-3 w-3" />}>{t('common.add')}</Button>
          </div>
          {filters.map((f, i) => (
            <div key={i} className="flex items-center gap-2 mb-2">
              <Select value={f.field} onChange={e => updateFilter(i, 'field', e.target.value)}
                options={fields.map(fi => ({ value: fi.key, label: fi.label }))} className="flex-1" />
              <Select value={f.operator} onChange={e => updateFilter(i, 'operator', e.target.value)}
                options={OPERATORS} className="w-36" />
              <Input value={f.value} onChange={e => updateFilter(i, 'value', e.target.value)} className="flex-1" />
              <button onClick={() => removeFilter(i)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select label={t('reports.sortBy')} value={sortBy} onChange={e => setSortBy(e.target.value)}
            options={[{ value: '', label: '--' }, ...fields.map(f => ({ value: f.key, label: f.label }))]} />
          <Select label={t('reports.sortOrder')} value={sortOrder} onChange={e => setSortOrder(e.target.value as 'ASC' | 'DESC')}
            options={[{ value: 'ASC', label: 'Ascending' }, { value: 'DESC', label: 'Descending' }]} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('reports.chartConfig')}</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={chartType} onChange={e => setChartType(e.target.value)}
              options={[{ value: '', label: t('common.none') }, { value: 'bar', label: 'Bar Chart' }, { value: 'line', label: 'Line Chart' }, { value: 'pie', label: 'Pie Chart' }]} />
            <Select value={chartXField} onChange={e => setChartXField(e.target.value)}
              options={[{ value: '', label: 'X Axis' }, ...fields.map(f => ({ value: f.key, label: f.label }))]} />
            <Select value={chartYField} onChange={e => setChartYField(e.target.value)}
              options={[{ value: '', label: 'Y Axis' }, ...fields.map(f => ({ value: f.key, label: f.label }))]} />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/reports/builder')}>{t('common.cancel')}</Button>
          <Button onClick={handleSave} loading={saving} icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
        </div>
      </div>
    </div>
  );
}
