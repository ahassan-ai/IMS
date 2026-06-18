import { baseTemplate } from './base';

export interface TemplateData {
  title: string;
  message: string;
  sourceType?: string;
  sourceId?: string;
  actionUrl?: string;
  recipientName?: string;
}

const typeIcons: Record<string, string> = {
  audit: '🔍',
  ncr: '⚠️',
  finding: '📋',
  capa: '🛠️',
  document: '📄',
  risk: '🎯',
  review: '📊',
  approval: '✅',
};

const typeColors: Record<string, string> = {
  audit: '#6366f1',
  ncr: '#ef4444',
  finding: '#f59e0b',
  capa: '#3b82f6',
  document: '#8b5cf6',
  risk: '#ec4899',
  review: '#14b8a6',
  approval: '#22c55e',
};

function getTypeStyle(sourceType?: string): { icon: string; color: string; label: string } {
  const st = sourceType?.toLowerCase() || '';
  return {
    icon: typeIcons[st] || '📬',
    color: typeColors[st] || '#1a56db',
    label: st.charAt(0).toUpperCase() + st.slice(1) || 'Notification',
  };
}

export function renderTemplate(data: TemplateData): string {
  const style = getTypeStyle(data.sourceType);
  const body = `
    <table style="width:100%;border-collapse:collapse">
      ${data.recipientName ? `
      <tr><td style="padding-bottom:16px;font-size:15px;color:#374151">
        Dear <strong>${data.recipientName}</strong>,
      </td></tr>` : ''}
      <tr>
        <td style="padding-bottom:16px">
          <span style="display:inline-block;padding:4px 12px;border-radius:12px;font-size:13px;font-weight:600;color:#fff;background:${style.color}">
            ${style.icon} ${style.label}
          </span>
        </td>
      </tr>
      <tr>
        <td style="padding-bottom:12px;font-size:15px;line-height:1.6;color:#374151">
          ${data.message}
        </td>
      </tr>
      ${data.actionUrl ? `
      <tr>
        <td style="padding:8px 0 16px">
          <a href="${data.actionUrl}" style="display:inline-block;padding:10px 24px;border-radius:6px;font-size:14px;font-weight:600;color:#fff;background:${style.color};text-decoration:none">
            View Details
          </a>
        </td>
      </tr>` : ''}
      ${data.sourceId ? `
      <tr>
        <td style="padding:12px 0;font-size:13px;color:#6b7280;border-top:1px solid #e5e7eb">
          Reference: <code style="background:#f3f4f6;padding:2px 6px;border-radius:4px">${data.sourceId}</code>
        </td>
      </tr>` : ''}
    </table>`;
  return baseTemplate(data.title, body);
}
