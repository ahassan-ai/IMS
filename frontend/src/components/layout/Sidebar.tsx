import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import {
  ChevronDown,
  LayoutDashboard,
  ClipboardCheck,
  FileCheck,
  ClipboardList,
  CheckSquare,
  Clock,
  Search,
  FileX,
  ShieldCheck,
  Users,
  UserCog,
  FileText,
  AlertTriangle,
  BarChart3,
  Brain,
  Settings,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  GitCompare,
  Target,
  ScrollText,
  Kanban,
  Database,
  Building2,
  MapPin,
  FolderKanban,
  FolderSearch,
  Workflow,
  Layers,
  BookOpen,
} from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';

interface NavItem {
  path?: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: { path: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

interface NavSection {
  label: string;
  color: keyof typeof colorMap;
  items: NavItem[];
}

const colorMap = {
  indigo: { text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20', border: 'border-indigo-500' },
  emerald: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-500' },
  amber: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-500' },
  violet: { text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-900/20', border: 'border-violet-500' },
  rose: { text: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/20', border: 'border-rose-500' },
  cyan: { text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-50 dark:bg-cyan-900/20', border: 'border-cyan-500' },
  orange: { text: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-500' },
  teal: { text: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-900/20', border: 'border-teal-500' },
};

const navSections: NavSection[] = [
  {
    label: 'nav.section.overview',
    color: 'indigo',
    items: [{ path: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'nav.section.audit',
    color: 'emerald',
    items: [
      {
        label: 'nav.auditPrograms',
        icon: ClipboardCheck,
        children: [
          { path: '/audit-programs', label: 'auditProgram.listView', icon: ClipboardList },
          { path: '/audit-programs/schedule', label: 'auditProgram.scheduleView', icon: ScrollText },
          { path: '/audit-programs/matrix', label: 'auditProgram.matrixView', icon: GitCompare },
        ],
      },
      { path: '/audits', label: 'nav.audits', icon: FileCheck },
      { path: '/checklists', label: 'nav.checklists', icon: CheckSquare },
    ],
  },
  {
    label: 'nav.section.quality',
    color: 'amber',
    items: [
      { path: '/findings', label: 'nav.findings', icon: Search },
      { path: '/ncrs', label: 'nav.ncrs', icon: FileX },
      { path: '/capa', label: 'nav.capa', icon: ShieldCheck },
    ],
  },
  {
    label: 'nav.section.resources',
    color: 'violet',
    items: [
      { path: '/auditors', label: 'nav.auditors', icon: Users },
      { path: '/documents', label: 'nav.documents', icon: FileText },
      { path: '/documents/registers', label: 'nav.documentRegisters', icon: FolderSearch },
    ],
  },
  {
    label: 'nav.section.risk',
    color: 'rose',
    items: [
      {
        label: 'nav.risks',
        icon: AlertTriangle,
        children: [
          { path: '/risks', label: 'risk.title', icon: AlertTriangle },
          { path: '/opportunities', label: 'nav.opportunities', icon: TrendingUp },
          { path: '/compliance-obligations', label: 'nav.complianceObligations', icon: Target },
          { path: '/risk-matrix', label: 'nav.riskMatrix', icon: Kanban },
        ],
      },
    ],
  },
  {
    label: 'nav.section.management',
    color: 'cyan',
    items: [
      { path: '/management-review', label: 'nav.managementReview', icon: BarChart3 },
      {
        label: 'nav.reports',
        icon: BarChart3,
        children: [
          { path: '/reports', label: 'reports.generator', icon: BarChart3 },
          { path: '/reports/builder', label: 'reports.builder', icon: ClipboardList },
          { path: '/reports/schedules', label: 'reports.scheduledReports', icon: Clock },
        ],
      },
    ],
  },
  {
    label: 'nav.section.knowledge',
    color: 'indigo',
    items: [
      { path: '/knowledge', label: 'nav.knowledge', icon: BookOpen },
    ],
  },
  {
    label: 'nav.section.tools',
    color: 'orange',
    items: [{ path: '/ai-assistant', label: 'nav.aiAssistant', icon: Brain }],
  },
  {
    label: 'nav.section.automation',
    color: 'violet',
    items: [
      { path: '/workflows', label: 'nav.workflowDesigner', icon: Workflow },
      { path: '/approval-matrices', label: 'nav.approvalMatrix', icon: Layers },
    ],
  },
  {
    label: 'nav.section.system',
    color: 'violet',
    items: [
      { path: '/users', label: 'nav.users', icon: Users },
      { path: '/roles', label: 'nav.roles', icon: UserCog },
    ],
  },
  {
    label: 'nav.section.referenceData',
    color: 'teal',
    items: [
      {
        label: 'nav.referenceData',
        icon: Database,
        children: [
          { path: '/departments', label: 'nav.departments', icon: Building2 },
          { path: '/sites', label: 'nav.sites', icon: MapPin },
          { path: '/iso-standards', label: 'nav.isoStandards', icon: FileText },
          { path: '/projects', label: 'nav.projects', icon: FolderKanban },
        ],
      },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobile?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ collapsed, onToggle, mobile, onMobileClose }: SidebarProps) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const direction = useUIStore((s) => s.direction);

  const isActiveRoute = (path: string) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(path);
  };

  const defaultExpanded = navSections
    .flatMap((s) => s.items)
    .filter((item) => item.children?.some((child) => isActiveRoute(child.path)))
    .reduce((acc, item) => ({ ...acc, [item.label]: true }), {} as Record<string, boolean>);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(defaultExpanded);

  const toggleExpanded = (label: string) => {
    setExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const renderNavItem = (item: NavItem, color: keyof typeof colorMap) => {
    const c = colorMap[color];
    if (item.children) {
      const isOpen = expanded[item.label] ?? false;
      return (
        <div key={item.label} className="space-y-1">
          <button
            onClick={() => toggleExpanded(item.label)}
            className={clsx(
              'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors w-full text-left',
              direction === 'rtl' ? 'text-right' : 'text-left',
              isOpen
                ? c.text
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            )}
          >
            <div className="relative">
              <item.icon className={clsx('h-5 w-5 flex-shrink-0', isOpen ? c.text : '')} />
              {collapsed && (
                <ChevronDown className={clsx('h-2.5 w-2.5 absolute -bottom-1 transition-transform', direction === 'rtl' ? '-left-1' : '-right-1', isOpen && 'rotate-180', isOpen ? c.text : 'text-gray-400')} />
              )}
            </div>
            {!collapsed && (
              <>
                <span className="flex-1">{t(item.label)}</span>
                <ChevronDown
                  className={clsx(
                    'h-4 w-4 transition-transform duration-200',
                    isOpen && 'rotate-180',
                    isOpen ? c.text : 'text-gray-400'
                  )}
                />
              </>
            )}
          </button>
          {!collapsed && (
            <div
              className={clsx(
                'overflow-hidden transition-all duration-200',
                direction === 'rtl' ? 'mr-8' : 'ml-8',
                isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              )}
            >
              <div className="space-y-0.5 pt-1">
                {item.children.map((child) => (
                  <NavLink
                    key={child.path}
                    to={child.path}
                    onClick={mobile ? onMobileClose : undefined}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors',
                        isActive
                          ? clsx(c.bg, c.text)
                          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                      )
                    }
                    end
                  >
                    <child.icon className="h-4 w-4 flex-shrink-0" />
                    <span>{t(child.label)}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    const isItemActive = isActiveRoute(item.path!);
    return (
      <NavLink
        key={item.path}
        to={item.path!}
        onClick={mobile ? onMobileClose : undefined}
        className={({ isActive }) =>
          clsx(
            'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
            isActive
              ? clsx(c.bg, c.text)
              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
          )
        }
      >
        <item.icon className={clsx('h-5 w-5 flex-shrink-0', isItemActive && c.text)} />
        {!collapsed && <span>{t(item.label)}</span>}
      </NavLink>
    );
  };

  return (
    <aside
      className={clsx(
        'fixed top-0 z-40 flex flex-col h-screen bg-white dark:bg-gray-900 dark:border-gray-800 transition-all duration-300 no-print',
        collapsed ? 'w-16' : 'w-64',
        direction === 'rtl' ? 'right-0 border-l' : 'left-0 border-r',
        mobile && 'shadow-xl'
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b dark:border-gray-800 flex-shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-primary-600" />
            <span className="font-bold text-gray-900 dark:text-gray-100">
              {t('app.shortName')}
            </span>
          </div>
        )}
        {collapsed && (
          <ShieldCheck className="h-7 w-7 text-primary-600 mx-auto" />
        )}
        {!mobile && (
          <button
            onClick={onToggle}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {direction === 'rtl' ? (
              collapsed ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )
            ) : collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      <nav className="p-3 overflow-y-auto flex-1 scrollbar-thin">
        {navSections.map((section) => {
          const c = colorMap[section.color];
          const dotBg = {
            indigo: 'bg-indigo-400', emerald: 'bg-emerald-400', amber: 'bg-amber-400',
            violet: 'bg-violet-400', rose: 'bg-rose-400', cyan: 'bg-cyan-400', orange: 'bg-orange-400',
            teal: 'bg-teal-400',
          }[section.color];
          return (
            <div key={section.label} className="mb-4">
              {!collapsed && (
                <div className="px-3 pt-2 pb-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={clsx('w-1 h-2.5 rounded-full', dotBg)} />
                    <span className={clsx('text-[10px] font-semibold uppercase tracking-widest', c.text)}>
                      {t(section.label)}
                    </span>
                  </div>
                  <div className="border-t border-gray-100 dark:border-gray-800" />
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => renderNavItem(item, section.color))}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <NavLink
          to="/settings"
          onClick={mobile ? onMobileClose : undefined}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 px-3 py-3 text-sm font-medium transition-colors',
              isActive
                ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
              collapsed ? 'justify-center' : ''
            )
          }
        >
          <Settings className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span>{t('nav.settings')}</span>}
        </NavLink>
      </div>
    </aside>
  );
}
