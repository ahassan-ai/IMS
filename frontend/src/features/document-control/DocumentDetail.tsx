import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit, Download, History, CheckCircle, XCircle, Send, FileText, Eye } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import type { Document, Approval } from '@/types';
import { clsx } from 'clsx';
import { documentService } from '@/services/document.service';

export default function DocumentDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState<Document | null>(null);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSignature, setShowSignature] = useState(false);
  const [activeApproval, setActiveApproval] = useState<string | null>(null);
  const [signatureName, setSignatureName] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState(false);

  const [fileUrl, setFileUrl] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      documentService.getById(id).then((document) => {
        setDoc(document);
        setApprovals((document as any).approvals || []);
      }).finally(() => setLoading(false));

      documentService.download(id).then((blob) => {
        const url = URL.createObjectURL(blob);
        setFileUrl(url);
        return () => URL.revokeObjectURL(url);
      }).catch(() => {});
    }
  }, [id]);

  const handleApprove = (approvalId: string) => {
    setActiveApproval(approvalId);
    setShowSignature(true);
  };

  const handleReject = (approvalId: string) => {
    setActiveApproval(approvalId);
    setShowReject(true);
  };

  const confirmApprove = async () => {
    if (!activeApproval || !id) return;
    try {
      await documentService.approve(activeApproval, { signature: signatureName });
      setShowSignature(false);
      setSignatureName('');
      toast.success(t('common.success'));
      const updated = await documentService.getById(id);
      setDoc(updated);
      setApprovals((updated as any).approvals || []);
    } catch {
      toast.error(t('common.error'));
    }
  };

  const confirmReject = async () => {
    if (!activeApproval || !id) return;
    try {
      await documentService.reject(activeApproval, { reason: rejectReason });
      setShowReject(false);
      setRejectReason('');
      toast.success(t('common.success'));
      const updated = await documentService.getById(id);
      setDoc(updated);
      setApprovals((updated as any).approvals || []);
    } catch {
      toast.error(t('common.error'));
    }
  };

  const handleDownload = async () => {
    if (!id) return;
    try {
      const blob = await documentService.download(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc?.title || 'document';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t('common.error'));
    }
  };

  const handleSubmitForReview = async () => {
    if (!id) return;
    try {
      await documentService.submitForReview(id);
      toast.success(t('document.submittedForReview'));
      const updated = await documentService.getById(id);
      setDoc(updated);
    } catch {
      toast.error(t('common.error'));
    }
  };

  if (loading || !doc) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const tabs = [
    { id: 'details', label: t('common.details'), icon: <FileText className="h-4 w-4" />, content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('document.documentNumber')} value={(doc as any).code || (doc as any).documentNumber || doc.code || '—'} />
          <Card title={t('document.documentType')} value={t('document.' + doc.type)} />
          <Card title={t('document.version')} value={<Badge>v{doc.currentVersion}</Badge>} />
          <Card title={t('document.status')} value={<StatusBadge status={doc.status} type="document" />} />
          <Card title={t('document.owner')} value={
            (doc as any).owner
              ? [(doc as any).owner.firstName, (doc as any).owner.lastName].filter(Boolean).join(' ') || (doc as any).owner.email
              : doc.ownerId || '—'
          } />
          <Card title={t('document.department')} value={(doc as any).department?.name || doc.departmentId || '—'} />
          <Card title={t('document.issueDate')} value={(doc as any).issueDate ? new Date((doc as any).issueDate).toLocaleDateString() : '—'} />
          <Card title={t('document.pageCount')} value={(doc as any).pageCount || '—'} />
          <Card title={t('document.lastModifiedDate')} value={(doc as any).lastModifiedDate ? new Date((doc as any).lastModifiedDate).toLocaleDateString() : '—'} />
          <Card title={t('document.format')} value={(doc as any).format ? t(`document.format${(doc as any).format.charAt(0).toUpperCase() + (doc as any).format.slice(1)}`) : '—'} />
          <Card title={t('document.media')} value={(doc as any).media || '—'} />
          <Card title={t('document.language')} value={(doc as any).language || '—'} />
          <Card title={t('document.retentionPeriod')} value={(doc as any).retentionPeriod || '—'} />
        </div>
        <Card title={t('document.keywords')}>
          <div className="flex gap-2 flex-wrap">
            {Array.isArray(doc.keywords) && doc.keywords.length > 0
              ? doc.keywords.map((kw) => <Badge key={kw}>{kw}</Badge>)
              : <span className="text-gray-400 text-sm">—</span>
            }
          </div>
        </Card>
      </div>
    )},
    { id: 'preview', label: t('document.preview'), icon: <Eye className="h-4 w-4" />, content: (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{t('document.previewDescription')}</p>
          <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={handleDownload}>
            {t('common.download')}
          </Button>
        </div>
        <div className="border dark:border-gray-700 rounded-lg overflow-hidden" style={{ height: '75vh' }}>
          {fileUrl ? (
            <iframe
              src={fileUrl}
              className="w-full h-full"
              title={doc.title}
            />
          ) : (
            <p className="text-center text-gray-500 mt-8">{t('common.loading')}</p>
          )}
        </div>
      </div>
    )},
    { id: 'versions', label: t('document.versionHistory'), icon: <History className="h-4 w-4" />, content: (
      <div className="space-y-3">
        {(doc.versions || []).length === 0 && (
          <p className="text-gray-400 text-sm text-center py-4">{t('common.noData')}</p>
        )}
        {(doc.versions || []).map((ver, idx) => (
          <div key={ver.id || `${ver.versionNumber}-${idx}`} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge>v{ver.versionNumber}</Badge>
                <span className="text-sm text-gray-500">{ver.createdAt ? new Date(ver.createdAt).toLocaleDateString() : ''}</span>
                <span className="text-sm text-gray-500">
                  {ver.createdBy
                    ? `by ${[ver.createdBy.firstName, ver.createdBy.lastName].filter(Boolean).join(' ')}`
                    : ver.createdById ? `by ${ver.createdById}` : ''
                  }
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{ver.changeSummary || '—'}</p>
            </div>
            <div className="flex gap-2">
              {ver.filePath && <Button variant="ghost" size="sm" icon={<Download className="h-4 w-4" />}>{t('common.download')}</Button>}
            </div>
          </div>
        ))}
      </div>
    )},
    { id: 'approvals', label: t('document.approvals'), icon: <CheckCircle className="h-4 w-4" />, content: (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">{t('document.reviewers')}</h3>
          <Button size="sm" onClick={handleSubmitForReview} icon={<Send className="h-4 w-4" />}>{t('document.submitForReview')}</Button>
        </div>

        <div className="space-y-3">
          {approvals.map((approval) => (
            <div key={approval.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {approval.approvedById?.charAt(0).toUpperCase() || '?'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {approval.approvedById || 'Pending Assignee'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(approval.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={approval.status} type="audit" />
                  {approval.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="primary" onClick={() => handleApprove(approval.id)} icon={<CheckCircle className="h-4 w-4" />}>
                        {t('document.approve')}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleReject(approval.id)} icon={<XCircle className="h-4 w-4" />}>
                        {t('document.reject')}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              {approval.comments && (
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 ml-13">
                  {approval.comments}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/documents')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{doc.title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon={<Download className="h-4 w-4" />}>{t('common.download')}</Button>
          <Button onClick={() => navigate(`/documents/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
        </div>
      </div>

      <Tabs tabs={tabs} defaultTab="details" />

      <Modal isOpen={showSignature} onClose={() => setShowSignature(false)} title={t('document.approve')}>
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{t('document.signature')}</p>
          <Input value={signatureName} onChange={(e) => setSignatureName(e.target.value)} placeholder={t('common.name')} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowSignature(false)}>{t('common.cancel')}</Button>
            <Button onClick={confirmApprove} disabled={!signatureName.trim()}>{t('document.approve')}</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showReject} onClose={() => setShowReject(false)} title={t('document.reject')}>
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{t('document.rejectionReason')}</p>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
            rows={3}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowReject(false)}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={confirmReject} disabled={!rejectReason.trim()}>{t('document.reject')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}