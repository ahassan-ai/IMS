import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { governanceService } from '@/services/governance.service';
import { ShieldCheck, FileSearch, CheckCircle, AlertTriangle, Activity, Fingerprint, Database, Lock } from 'lucide-react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/layout/PageHeader';

function StatCard({ title, value, sub, icon: Icon, color }: {
  title: string; value: string | number; sub?: string; icon: any; color: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</span>
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  );
}

function DimensionScore({ label, score, total, detail }: {
  label: string; score: number; total: number; detail: string;
}) {
  const degree = Math.min(180 + (score / 100) * 180, 360);
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-xs text-gray-400">{detail}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <svg className="w-16 h-16 -rotate-90" viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-gray-200 dark:text-gray-700" />
            <circle cx="20" cy="20" r="16" fill="none" strokeWidth="3"
              stroke={score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444'}
              strokeDasharray={`${(score / 100) * 100.53} 100.53`}
              strokeLinecap="round"
            />
          </svg>
          <span className={`absolute text-sm font-bold ${score >= 80 ? 'text-emerald-600' : score >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
            {score}%
          </span>
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          <div>Total: {total}</div>
        </div>
      </div>
    </div>
  );
}

export default function GovernanceDashboardPage() {
  const { t } = useTranslation();

  const { data: govKpis, isLoading: kpisLoading } = useQuery({
    queryKey: ['governance-kpis'],
    queryFn: governanceService.getGovernanceKpis,
  });

  const { data: imsPerf, isLoading: perfLoading } = useQuery({
    queryKey: ['ims-performance'],
    queryFn: governanceService.getImsPerformance,
  });

  const { data: privacySum } = useQuery({
    queryKey: ['privacy-summary'],
    queryFn: governanceService.getPrivacySummary,
  });

  const { data: blockchainInfo } = useQuery({
    queryKey: ['blockchain-info'],
    queryFn: governanceService.getBlockchainInfo,
  });

  if (kpisLoading || perfLoading) return <LoadingSpinner fullScreen />;

  const dims = govKpis?.dimensions || {};
  const dimList = Object.values(dims);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('governance.dashboard') || 'Governance Dashboard'}
        subtitle={t('governance.subtitle') || 'Integrated Management System Performance'}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('governance.governanceScore') || 'Governance Score'}
          value={govKpis?.governanceScore ?? 0}
          icon={ShieldCheck}
          color="bg-indigo-500"
        />
        <StatCard
          title={t('governance.findings') || 'Findings'}
          value={dims?.findings?.total ?? 0}
          sub={`${dims?.findings?.closed ?? 0} closed`}
          icon={FileSearch}
          color="bg-amber-500"
        />
        <StatCard
          title={t('governance.digitalSignatures') || 'Digital Signatures'}
          value={govKpis?.digitalSignatures?.total ?? 0}
          icon={Fingerprint}
          color="bg-blue-500"
        />
        <StatCard
          title={t('governance.blockchainAnchors') || 'Blockchain Anchors'}
          value={blockchainInfo?.totalAnchors ?? 0}
          sub={`${blockchainInfo?.anchoredCount ?? 0} anchored`}
          icon={Database}
          color="bg-emerald-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <Activity className="h-4 w-4" />
            {t('governance.imsDimensions') || 'IMS Performance Dimensions'}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {dimList.map((d: any) => (
              <DimensionScore
                key={d.label}
                label={d.label}
                score={d.score}
                total={d.total}
                detail={`${d.completed ?? d.closed ?? d.effective ?? ''}/${d.total}`}
              />
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <Lock className="h-4 w-4" />
            {t('governance.complianceOverview') || 'Compliance & Privacy Overview'}
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-300">GDPR / PDPL Compliance</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {privacySum?.complianceScore ?? 0}%
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-300">Data Processing Records</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {privacySum?.dataProcessingRecords?.active ?? 0} / {privacySum?.dataProcessingRecords?.total ?? 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-300">Consent Records</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {privacySum?.consents?.granted ?? 0} / {privacySum?.consents?.total ?? 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-300">Data Subject Requests</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {privacySum?.dataSubjectRequests?.open ?? 0} open / {privacySum?.dataSubjectRequests?.total ?? 0} total
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-300">PIAs</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {privacySum?.privacyImpactAssessments?.approved ?? 0} / {privacySum?.privacyImpactAssessments?.total ?? 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-300">Blockchain Status</span>
              <span className={`text-sm font-semibold ${blockchainInfo?.chainIntegrity === 'verified' ? 'text-emerald-600' : 'text-amber-600'}`}>
                {(blockchainInfo?.chainIntegrity || 'unknown')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {imsPerf?.auditStatusDistribution && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            {t('governance.auditStatus') || 'Audit Status Distribution'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {imsPerf.auditStatusDistribution.map((s: any) => (
              <div key={s.status} className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                <span className="text-gray-600 dark:text-gray-300 capitalize">{s.status?.replace('_', ' ')}</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
