import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, FormInput, Clock, Send, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { documentService } from '@/services/document.service';
import { userService } from '@/services/user.service';
import type { Document } from '@/types';
import api from '@/services/api';
import toast from 'react-hot-toast';

export default function DocumentRegisters() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showDistributionModal, setShowDistributionModal] = useState(false);
  const [distForm, setDistForm] = useState({ documentId: '', recipientId: '', distributedVersion: 1, notes: '' });

  const { data: inventory } = useQuery({
    queryKey: ['registers-inventory'],
    queryFn: () => api.get('/documents/registers/inventory').then(r => r.data) as Promise<Document[]>,
  });

  const { data: forms } = useQuery({
    queryKey: ['registers-forms'],
    queryFn: () => api.get('/documents/registers/forms').then(r => r.data) as Promise<Document[]>,
  });

  const { data: retention } = useQuery({
    queryKey: ['registers-retention'],
    queryFn: () => api.get('/documents/registers/retention').then(r => r.data) as Promise<Document[]>,
  });

  const { data: distributionDocs } = useQuery({
    queryKey: ['registers-distribution'],
    queryFn: () => api.get('/documents/registers/distribution').then(r => r.data) as Promise<Document[]>,
  });

  const { data: distributions } = useQuery({
    queryKey: ['distributions'],
    queryFn: () => api.get('/documents/distributions').then(r => r.data),
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });

  const recordMutation = useMutation({
    mutationFn: (data: any) => api.post('/documents/distributions', data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['distributions'] });
      setShowDistributionModal(false);
      setDistForm({ documentId: '', recipientId: '', distributedVersion: 1, notes: '' });
    },
    onError: () => toast.error(t('common.error')),
  });

  const acknowledgeMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/documents/distributions/${id}/acknowledge`),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['distributions'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const commonDocColumns = [
    { key: 'documentNumber', header: t('document.documentNumber'), sortable: true },
    { key: 'title', header: t('document.documentTitle'), sortable: true },
    { key: 'type', header: t('document.documentType'), render: (item: any) => t('document.' + item.type) },
    { key: 'currentVersion', header: t('document.version'), render: (item: any) => <Badge>v{item.currentVersion}</Badge> },
    { key: 'status', header: t('document.status'), render: (item: any) => <StatusBadge status={item.status} type="document" /> },
    { key: 'department', header: t('document.department'), render: (item: any) => item.department?.name || '—' },
  ];

  const tabs = [
    {
      id: 'inventory',
      label: t('document.inventoryRegister'),
      icon: <FileText className="h-4 w-4" />,
      content: (
        <DataTable
          columns={[
            ...commonDocColumns,
            { key: 'format', header: t('document.format'), render: (item: any) => item.format ? t(`document.format${item.format.charAt(0).toUpperCase() + item.format.slice(1)}`) : '—' },
            { key: 'media', header: t('document.media'), render: (item: any) => item.media || '—' },
            { key: 'language', header: t('document.language'), render: (item: any) => item.language || '—' },
            { key: 'issueDate', header: t('document.issueDate') },
          ]}
          data={inventory || []}
          keyExtractor={(item: any) => item.id}
          searchable
        />
      ),
    },
    {
      id: 'forms',
      label: t('document.formsRegister'),
      icon: <FormInput className="h-4 w-4" />,
      content: (
        <DataTable
          columns={[
            ...commonDocColumns,
            { key: 'format', header: t('document.format') },
            { key: 'issueDate', header: t('document.issueDate') },
            { key: 'owner', header: t('document.owner'), render: (item: any) => item.owner ? `${item.owner.firstName || ''} ${item.owner.lastName || ''}`.trim() : '—' },
          ]}
          data={forms || []}
          keyExtractor={(item: any) => item.id}
          searchable
        />
      ),
    },
    {
      id: 'retention',
      label: t('document.retentionRegister'),
      icon: <Clock className="h-4 w-4" />,
      content: (
        <DataTable
          columns={[
            ...commonDocColumns,
            { key: 'retentionPeriod', header: t('document.retentionPeriod'), render: (item: any) => item.retentionPeriod || <span className="text-warning-600 font-medium">{t('document.notDefined')}</span> },
            { key: 'issueDate', header: t('document.issueDate') },
          ]}
          data={retention || []}
          keyExtractor={(item: any) => item.id}
          searchable
        />
      ),
    },
    {
      id: 'distribution',
      label: t('document.distributionRegister'),
      icon: <Send className="h-4 w-4" />,
      content: (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">{t('document.distributionLog')}</h3>
            <Button onClick={() => setShowDistributionModal(true)} icon={<Send className="h-4 w-4" />}>
              {t('document.recordDistribution')}
            </Button>
          </div>
          <DataTable
            columns={[
              { key: 'document', header: t('document.documentTitle'), render: (item: any) => item.document?.title || item.documentId },
              { key: 'recipient', header: 'Recipient', render: (item: any) => item.recipient ? `${item.recipient.firstName || ''} ${item.recipient.lastName || ''}`.trim() || item.recipient.email : '—' },
              { key: 'distributedVersion', header: t('document.version'), render: (item: any) => <Badge>v{item.distributedVersion}</Badge> },
              { key: 'distributedAt', header: 'Distributed At', render: (item: any) => item.distributedAt ? new Date(item.distributedAt).toLocaleDateString() : '—' },
              { key: 'acknowledged', header: 'Acknowledged', render: (item: any) => item.acknowledged ? <Badge variant="success"><Check className="h-3 w-3" /> {item.acknowledgedAt ? new Date(item.acknowledgedAt).toLocaleDateString() : 'Yes'}</Badge> : <Badge variant="warning">Pending</Badge> },
              { key: 'notes', header: t('common.notes'), render: (item: any) => item.notes || '—' },
              { key: 'actions', header: t('common.actions'), render: (item: any) => !item.acknowledged ? (
                <button onClick={() => acknowledgeMutation.mutate(item.id)} className="text-xs text-primary-600 hover:underline">
                  {t('document.acknowledge')}
                </button>
              ) : null },
            ]}
            data={distributions || []}
            keyExtractor={(item: any) => item.id}
            searchable
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('document.registers')}</h1>
        <p className="text-gray-500 text-sm mt-1">{t('document.registersDescription')}</p>
      </div>
      <Tabs tabs={tabs} defaultTab="inventory" />

      <Modal isOpen={showDistributionModal} onClose={() => setShowDistributionModal(false)} title={t('document.recordDistribution')}>
        <div className="space-y-4 p-2">
          <Select label={t('document.documentTitle')} required options={(distributionDocs || []).map((d: any) => ({ value: d.id, label: `${d.documentNumber} - ${d.title}` }))} value={distForm.documentId} onChange={(e) => setDistForm({ ...distForm, documentId: e.target.value })} />
          <Select label="Recipient" required options={(Array.isArray(users) ? users : []).map((u: any) => ({ value: u.id, label: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email }))} value={distForm.recipientId} onChange={(e) => setDistForm({ ...distForm, recipientId: e.target.value })} />
          <Input label={t('document.version')} type="number" min="1" value={String(distForm.distributedVersion)} onChange={(e) => setDistForm({ ...distForm, distributedVersion: parseInt(e.target.value) || 1 })} />
          <Input label={t('common.notes')} value={distForm.notes} onChange={(e) => setDistForm({ ...distForm, notes: e.target.value })} />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowDistributionModal(false)}>{t('common.cancel')}</Button>
            <Button onClick={() => recordMutation.mutate(distForm)} loading={recordMutation.isPending}>{t('common.save')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
