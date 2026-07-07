import { useRef, useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

type SaveFn<T> = (data: T) => Promise<void>;

interface AutoSaveOptions<T> {
  data: T;
  onSave: SaveFn<T>;
  delay?: number;
  key: string;
  enabled?: boolean;
}

interface AutoSaveState {
  saving: boolean;
  lastSaved: Date | null;
  hasChanges: boolean;
  triggerSave: () => Promise<void>;
}

export function useAutoSave<T extends Record<string, unknown>>({
  data,
  onSave,
  delay = 2000,
  key,
  enabled = true,
}: AutoSaveOptions<T>): AutoSaveState {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastDataRef = useRef<string>(JSON.stringify(data));
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const currentDataStr = JSON.stringify(data);
  const isDirty = currentDataStr !== lastDataRef.current;

  useEffect(() => {
    setHasChanges(isDirty);
  }, [isDirty]);

  const triggerSave = useCallback(async () => {
    if (!enabled || !isDirty) return;
    setSaving(true);
    try {
      await onSave(data);
      lastDataRef.current = JSON.stringify(data);
      setLastSaved(new Date());
      setHasChanges(false);
      toast.success('Auto-saved', { id: `autosave-${key}`, duration: 1500, position: 'bottom-right' });
    } catch {
      toast.error('Auto-save failed', { id: `autosave-${key}` });
    } finally {
      setSaving(false);
    }
  }, [data, onSave, enabled, isDirty, key]);

  useEffect(() => {
    if (!enabled || !isDirty) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(triggerSave, delay);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [data, delay, enabled, isDirty, triggerSave]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  return { saving, lastSaved, hasChanges, triggerSave };
}
