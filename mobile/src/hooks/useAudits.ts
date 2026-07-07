import { useState, useEffect, useCallback } from 'react';
import { auditService } from '@/api/audit.service';
import type { Audit, AuditStats } from '@/types';

export function useAudits() {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [auditData, statsData] = await Promise.all([
        auditService.getMyAudits({ limit: '50' }),
        auditService.getStats(),
      ]);
      setAudits(auditData.data);
      setStats(statsData);
    } catch (err: any) {
      setError(err?.message || 'Failed to load audits');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { audits, stats, loading, error, refresh: fetch };
}
