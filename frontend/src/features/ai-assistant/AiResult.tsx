import { FileText, AlertTriangle, ShieldCheck, Search } from 'lucide-react';
import { clsx } from 'clsx';

interface AiResultProps {
  data: Record<string, unknown>;
}

export function AiResult({ data }: AiResultProps) {
  if (!data || Object.keys(data).length === 0) return null;

  const type = data.type as string;
  const items = data.items as Array<{ label: string; value: string; severity?: string }> || [];

  return (
    <div className="mt-3 space-y-2 border-t pt-3 dark:border-gray-700">
      <div className="flex items-center gap-2 mb-2">
        {type === 'finding' && <FileText className="h-4 w-4 text-blue-500" />}
        {type === 'ncr' && <AlertTriangle className="h-4 w-4 text-red-500" />}
        {type === 'capa' && <ShieldCheck className="h-4 w-4 text-green-500" />}
        {type === 'analysis' && <Search className="h-4 w-4 text-purple-500" />}
        <span className="text-xs font-medium uppercase text-gray-500">{type}</span>
      </div>
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2 text-sm">
          <span className="font-medium text-gray-700 dark:text-gray-300 min-w-[100px]">{item.label}:</span>
          <span className={clsx(
            'text-gray-600 dark:text-gray-400',
            item.severity === 'high' && 'text-red-600 font-medium',
            item.severity === 'medium' && 'text-amber-600 font-medium'
          )}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}
