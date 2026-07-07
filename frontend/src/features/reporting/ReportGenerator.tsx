import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FileText, Eye, Download } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { Card } from '@/components/ui/Card';
import { reportingService } from '@/services/reporting.service';
import toast from 'react-hot-toast';

const schema = z.object({
  reportType: z.string().min(1),
  format: z.string().min(1),
  dateFrom: z.string().min(1),
  dateTo: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

const reportTypes = [
  { value: 'audit_summary', label: 'reports.auditSummary' },
  { value: 'finding_analysis', label: 'reports.findingAnalysis' },
  { value: 'ncr_summary', label: 'reports.ncrSummary' },
  { value: 'capa_status', label: 'reports.capaStatus' },
  { value: 'auditor_performance', label: 'reports.auditorPerformance' },
  { value: 'department_compliance', label: 'reports.departmentCompliance' },
  { value: 'management_review', label: 'reports.managementReview' },
  { value: 'risk_report', label: 'reports.riskReport' },
  { value: 'compliance_report', label: 'reports.complianceReport' },
];

const reportMethodMap: Record<string, (dateRange: { from: string; to: string }) => Promise<unknown>> = {
  audit_summary: reportingService.getAuditSummary,
  finding_analysis: reportingService.getClauseCompliance,
  ncr_summary: reportingService.getNcrSummary,
  capa_status: reportingService.getCapaSummary,
  auditor_performance: reportingService.getAuditorPerformance,
  department_compliance: reportingService.getDepartmentPerformance,
  management_review: reportingService.getExecutiveSummary,
  risk_report: reportingService.getClauseCompliance,
  compliance_report: reportingService.getClauseCompliance,
};

export default function ReportGenerator() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);

  const { register, handleSubmit, getValues, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const handleGenerate = async (data: FormData) => {
    setGenerating(true);
    try {
      const dateRange = { from: data.dateFrom, to: data.dateTo };
      const method = reportMethodMap[data.reportType];
      if (!method) throw new Error('Invalid report type');

      const reportData = await method(dateRange);

      sessionStorage.setItem('reportData', JSON.stringify(reportData));
      sessionStorage.setItem('reportType', data.reportType);
      sessionStorage.setItem('reportFormat', data.format);
      sessionStorage.setItem('dateRange', JSON.stringify(dateRange));

      navigate('/reports/preview');
    } catch {
      toast.error(t('common.error'));
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = async () => {
    const data = getValues();
    try {
      const blob = await reportingService.exportReport({
        type: data.reportType,
        format: data.format as 'pdf' | 'excel' | 'pptx' | 'docx' | 'csv',
        dateRange: { from: data.dateFrom, to: data.dateTo },
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report.${data.format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(t('common.success'));
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <PageHeader className="max-w-3xl">

      <Card>
        <form onSubmit={handleSubmit(handleGenerate)} className="space-y-4">
          <FormField name="reportType" register={register} errors={errors} label={t('reports.reportType')} required type="select" options={reportTypes.map(rt => ({ value: rt.value, label: t(rt.label) }))} placeholder={t('reports.selectReportType')} />
          <div className="grid grid-cols-2 gap-4">
            <FormField name="dateFrom" register={register} errors={errors} label={t('common.from')} required htmlType="date" />
            <FormField name="dateTo" register={register} errors={errors} label={t('common.to')} required htmlType="date" />
          </div>
          <FormField name="format" register={register} errors={errors} label={t('reports.format')} required type="select" options={[
            { value: 'pdf', label: t('reports.pdf') },
            { value: 'excel', label: t('reports.excel') },
            { value: 'csv', label: t('reports.csv') },
            { value: 'pptx', label: t('reports.pptx') },
            { value: 'docx', label: t('reports.docx') },
          ]} />

          <div className="flex gap-3 pt-4">
            <Button type="submit" loading={generating} icon={<FileText className="h-4 w-4" />}>{t('reports.generate')}</Button>
            <Button type="button" variant="outline" onClick={() => {
              const data = getValues();
              if (data.reportType) navigate('/reports/preview');
            }} icon={<Eye className="h-4 w-4" />}>{t('reports.previewReport')}</Button>
            <Button type="button" variant="outline" onClick={handleExport} icon={<Download className="h-4 w-4" />}>{t('reports.exportReport')}</Button>
          </div>
        </form>
      </Card>
    </PageHeader>
  );
}
