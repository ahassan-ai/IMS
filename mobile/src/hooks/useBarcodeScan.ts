import { useState, useCallback } from 'react';
import { assetService } from '@/api/asset.service';
import { documentService } from '@/api/document.service';
import type { Asset, Document } from '@/types';

interface ScanResult {
  type: 'asset' | 'document' | null;
  data: Asset | Document | null;
  error: string | null;
}

export function useBarcodeScan() {
  const [result, setResult] = useState<ScanResult>({ type: null, data: null, error: null });
  const [scanning, setScanning] = useState(false);

  const scan = useCallback(async (code: string) => {
    setScanning(true);
    setResult({ type: null, data: null, error: null });

    try {
      const asset = await assetService.getByBarcode(code);
      setResult({ type: 'asset', data: asset, error: null });
      return { type: 'asset' as const, data: asset };
    } catch { /* try document */ }

    try {
      const doc = await documentService.getByBarcode(code);
      setResult({ type: 'document', data: doc, error: null });
      return { type: 'document' as const, data: doc };
    } catch {
      const errMsg = `No item found with barcode: ${code}`;
      setResult({ type: null, data: null, error: errMsg });
      return { type: null, data: null, error: errMsg };
    } finally {
      setScanning(false);
    }
  }, []);

  return { scan, result, scanning };
}
