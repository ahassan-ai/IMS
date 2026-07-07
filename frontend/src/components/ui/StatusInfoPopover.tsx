import { useState } from 'react';
import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StatusInfoPopoverProps {
  status: string;
  type: 'audit' | 'audit_program' | 'auditor' | 'certificate' | 'knowledge' | 'approval_matrix' | 'project' | 'iso_standard' | 'user' | 'role' | 'department' | 'site' | 'organization' | 'finding' | 'ncr' | 'capa' | 'document' | 'risk' | 'review';
}

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

const sectionMap: Record<string, string> = {
  review: 'managementReview',
  audit_program: 'auditProgram',
  approval_matrix: 'approvalMatrix',
  iso_standard: 'isoStandard',
};

function getDescriptionKey(type: string, status: string): string {
  const mapped = sectionMap[type] || type;
  const camel = snakeToCamel(status);
  return `${mapped}.statusDescription.${camel}`;
}

function getReferenceDataKey(type: string, status: string, field: 'action' | 'responsible'): string {
  const mapped = sectionMap[type] || type;
  const camel = snakeToCamel(status);
  return `${mapped}.referenceData.${camel}.${field}`;
}

export function StatusInfoPopover({ status, type }: StatusInfoPopoverProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const descriptionKey = getDescriptionKey(type, status);
  const actionKey = getReferenceDataKey(type, status, 'action');
  const responsibleKey = getReferenceDataKey(type, status, 'responsible');

  const description = t(descriptionKey, { defaultValue: '' });
  const action = t(actionKey, { defaultValue: '' });
  const responsible = t(responsibleKey, { defaultValue: '' });

  if (!description && !action && !responsible) return null;

  return (
    <div className="relative inline-block"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        className="inline-flex items-center justify-center w-4 h-4 rounded-full text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Info className="w-3 h-3" />
      </button>

      {isOpen && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3 text-xs">
            {description && (
              <div className="mb-2">
                <p className="text-gray-700 dark:text-gray-200 leading-relaxed">{description}</p>
              </div>
            )}
            {(action || responsible) && (
              <div className="space-y-1 pt-1.5 border-t border-gray-100 dark:border-gray-700">
                {action && (
                  <div className="flex items-start gap-1.5">
                    <span className="text-primary-500 font-medium shrink-0">{t('permission.action')}:</span>
                    <span className="text-gray-600 dark:text-gray-400">{action}</span>
                  </div>
                )}
                {responsible && (
                  <div className="flex items-start gap-1.5">
                    <span className="text-primary-500 font-medium shrink-0">{t('auditManagement.responsible')}:</span>
                    <span className="text-gray-600 dark:text-gray-400">{responsible}</span>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px">
            <div className="border-4 border-transparent border-t-gray-200 dark:border-t-gray-700" />
          </div>
        </div>
      )}
    </div>
  );
}
