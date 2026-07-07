import { useState, useEffect, useCallback } from 'react';
import { findingService } from '@/api/finding.service';
import type { Finding } from '@/types';

export function useFindings(auditId?: string) {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = auditId
        ? await findingService.getByAudit(auditId)
        : (await findingService.getAll({ limit: '100' })).data;
      setFindings(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load findings');
    } finally {
      setLoading(false);
    }
  }, [auditId]);

  useEffect(() => { fetch(); }, [fetch]);

  return { findings, loading, error, refresh: fetch };
}
