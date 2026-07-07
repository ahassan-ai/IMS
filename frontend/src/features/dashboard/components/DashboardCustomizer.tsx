import { useState, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { GripVertical, Eye, EyeOff, RotateCcw, X, Sparkles, Brain, TrendingUp, AlertOctagon, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';
import type { DashboardWidget } from '@/hooks/useDashboardWidgets';
import type { ReactNode } from 'react';

interface DashboardCustomizerProps {
  widgets: DashboardWidget[];
  onToggle: (id: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onReset: () => void;
  onClose: () => void;
}

const AI_WIDGETS = new Set(['predictive-analytics', 'anomaly-detection', 'forecast-chart', 'risk-based-schedule']);

const widgetIcons: Record<string, ReactNode> = {
  'predictive-analytics': <Brain className="h-3.5 w-3.5" />,
  'anomaly-detection': <AlertOctagon className="h-3.5 w-3.5" />,
  'forecast-chart': <TrendingUp className="h-3.5 w-3.5" />,
  'risk-based-schedule': <CalendarDays className="h-3.5 w-3.5" />,
};

export function DashboardCustomizer({ widgets, onToggle, onReorder, onReset, onClose }: DashboardCustomizerProps) {
  const { t } = useTranslation();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const dragItem = useRef<number | null>(null);

  const handleDragStart = useCallback((index: number) => {
    dragItem.current = index;
    setDragIndex(index);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    setOverIndex(index);
  }, []);

  const handleDragEnd = useCallback(() => {
    if (dragItem.current !== null && overIndex !== null && dragItem.current !== overIndex) {
      onReorder(dragItem.current, overIndex);
    }
    dragItem.current = null;
    setDragIndex(null);
    setOverIndex(null);
  }, [overIndex, onReorder]);

  const basicWidgets = useMemo(() => widgets.filter((w) => !AI_WIDGETS.has(w.id)), [widgets]);
  const aiWidgets = useMemo(() => widgets.filter((w) => AI_WIDGETS.has(w.id)), [widgets]);

  const hiddenCount = useMemo(() => widgets.filter((w) => !w.visible).length, [widgets]);

  const renderWidgetItem = (widget: DashboardWidget, index: number, showBadge?: boolean) => (
    <div
      key={widget.id}
      draggable
      onDragStart={() => handleDragStart(index)}
      onDragOver={(e) => handleDragOver(e, index)}
      onDragEnd={handleDragEnd}
      onDragLeave={() => setOverIndex(null)}
      className={clsx(
        'flex items-center gap-3 p-3 rounded-lg transition-all duration-200 select-none',
        widget.visible
          ? 'bg-gray-50 dark:bg-gray-800/50'
          : 'bg-gray-100/50 dark:bg-gray-800/20 border border-dashed border-gray-200 dark:border-gray-700',
        dragIndex === index && 'opacity-50 scale-95 shadow-sm',
        overIndex === index && dragIndex !== index && 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/20',
        dragIndex !== null && dragIndex !== index && 'cursor-pointer',
        !widget.visible && 'opacity-60'
      )}
    >
      <div className="shrink-0 cursor-grab active:cursor-grabbing touch-none p-1 -ml-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
        <GripVertical className="h-4 w-4 text-gray-400" />
      </div>
      <span className="flex-1 text-sm text-gray-700 dark:text-gray-300 truncate flex items-center gap-2">
        {t(widget.title)}
        {showBadge && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 dark:from-purple-900/40 dark:to-blue-900/40 dark:text-purple-300">
            <Sparkles className="h-3 w-3" />
            AI
          </span>
        )}
      </span>
      <button
        onClick={() => onToggle(widget.id)}
        className={clsx(
          'p-1.5 rounded-lg transition-colors shrink-0',
          widget.visible
            ? 'text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20'
            : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
        )}
        title={widget.visible ? t('common.hide') : t('common.show')}
      >
        {widget.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </button>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl dark:bg-gray-900 animate-fade-in-scale">
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {t('dashboard.customizeTitle')}
            </h2>
            {hiddenCount > 0 && (
              <p className="text-xs text-gray-400 mt-0.5">
                {hiddenCount} {hiddenCount === 1 ? t('dashboard.widgetHidden') : t('dashboard.widgetsHidden')}
              </p>
            )}
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 max-h-96 overflow-y-auto space-y-3">
          {basicWidgets.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2 px-1">
                {t('dashboard.basicWidgets')}
              </p>
              <div className="space-y-1.5">
                {basicWidgets.map((w) => renderWidgetItem(w, widgets.indexOf(w)))}
              </div>
            </div>
          )}
          {aiWidgets.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-400 dark:text-purple-500 mb-2 px-1 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                {t('dashboard.aiWidgets')}
              </p>
              <div className="space-y-1.5">
                {aiWidgets.map((w) => renderWidgetItem(w, widgets.indexOf(w), true))}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between p-4 border-t dark:border-gray-800">
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-4 w-4" />
            {t('common.reset')}
          </Button>
          <Button size="sm" onClick={onClose}>
            {t('common.done')}
          </Button>
        </div>
      </div>
    </div>
  );
}
