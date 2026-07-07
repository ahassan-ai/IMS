import { useState, useRef, useCallback } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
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
  Award,
  Truck,
  Smile,
  Wrench,
  CalendarCheck,
  Lightbulb,
  GraduationCap,
  HeartHandshake,
  Gavel,
  Lock,
  LineChart,
  ListTree,
  HardDrive,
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
  blue: { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-500' },
  sky: { text: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-900/20', border: 'border-sky-500' },
  purple: { text: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-500' },
};

const navSections: NavSection[] = [
  {
    label: 'nav.section.overview',
    color: 'indigo',
    items: [
      { path: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'nav.section.governance',
    color: 'purple',
    items: [
      { path: '/governance', label: 'nav.governanceDashboard', icon: Gavel },
      {
        label: 'nav.compliance',
        icon: Lock,
        children: [
          { path: '/compliance-obligations', label: 'nav.complianceObligations', icon: Target },
        ],
      },
    ],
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
          { path: '/audit-programs/criteria', label: 'auditProgram.auditCriteria', icon: FileText },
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
      { path: '/certificates', label: 'nav.certificates', icon: Award },
      { path: '/suppliers', label: 'nav.suppliers', icon: Truck },
      { path: '/customer-satisfaction', label: 'nav.customerSatisfaction', icon: Smile },
      { path: '/asset-management', label: 'nav.assetManagement', icon: Wrench },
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
          { path: '/risks', label: 'nav.risks', icon: AlertTriangle },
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
        label: 'nav.meetings',
        icon: CalendarCheck,
        children: [
          { path: '/meetings', label: 'nav.meetings', icon: CalendarCheck },
          { path: '/meetings/calendar', label: 'meeting.calendarView', icon: CalendarCheck },
        ],
      },
      { path: '/suggestions', label: 'nav.suggestions', icon: Lightbulb },
      { path: '/training', label: 'nav.training', icon: GraduationCap },
      { path: '/ohs/hazards', label: 'nav.ohs', icon: HeartHandshake },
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
    label: 'nav.section.documents',
    color: 'violet',
    items: [
      {
        label: 'nav.documents',
        icon: FileText,
        children: [
          { path: '/documents', label: 'nav.documents', icon: FileText },
          { path: '/documents/registers', label: 'nav.documentRegisters', icon: FolderSearch },
        ],
      },
    ],
  },
  {
    label: 'nav.section.knowledge',
    color: 'purple',
    items: [
      { path: '/knowledge', label: 'nav.knowledge', icon: BookOpen },
    ],
  },
  {
    label: 'nav.section.resources',
    color: 'orange',
    items: [
      { path: '/auditors', label: 'nav.auditors', icon: Users },
    ],
  },
  {
    label: 'nav.section.automationAI',
    color: 'blue',
    items: [
      { path: '/predictive-analytics', label: 'nav.predictiveAnalytics', icon: LineChart },
      { path: '/workflows', label: 'nav.workflowDesigner', icon: Workflow },
      { path: '/approval-matrices', label: 'nav.approvalMatrix', icon: Layers },
      { path: '/ai-assistant', label: 'nav.aiAssistant', icon: Brain },
    ],
  },
  {
    label: 'nav.section.system',
    color: 'sky',
    items: [
      { path: '/users', label: 'nav.users', icon: Users },
      { path: '/roles', label: 'nav.roles', icon: UserCog },
      { path: '/admin/backup', label: 'nav.backup', icon: HardDrive },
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
          { path: '/organizations', label: 'nav.organizations', icon: Building2 },
          { path: '/departments', label: 'nav.departments', icon: Building2 },
          { path: '/sites', label: 'nav.sites', icon: MapPin },
          { path: '/iso-standards', label: 'nav.isoStandards', icon: FileText },
          { path: '/clauses', label: 'isoStandard.clauses', icon: ListTree },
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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const direction = useUIStore((s) => s.direction);

  const handleNav = useCallback((path: string) => {
    navigate(path);
    if (mobile) onMobileClose?.();
  }, [navigate, mobile, onMobileClose]);

  const isActiveRoute = (path: string) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(path);
  };

  const defaultExpanded = navSections
    .flatMap((s) => s.items)
    .filter((item) => item.children?.some((child) => isActiveRoute(child.path)))
    .reduce((acc, item) => ({ ...acc, [item.label]: true }), {} as Record<string, boolean>);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(defaultExpanded);
  const [collapsedHover, setCollapsedHover] = useState<string | null>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const collapsedHoverBtnRef = useRef<HTMLButtonElement | null>(null);

  const handleCollapsedHoverEnter = (label: string) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setCollapsedHover(label);
  };

  const handleCollapsedHoverLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setCollapsedHover(null);
    }, 200);
  };

  const toggleExpanded = (label: string) => {
    setExpanded((prev) => {
      const willOpen = !prev[label];
      if (willOpen) {
        return { [label]: true };
      }
      return { ...prev, [label]: false };
    });
  };

  const renderNavItem = (item: NavItem, color: keyof typeof colorMap) => {
    const c = colorMap[color];
    if (item.children) {
      const isOpen = expanded[item.label] ?? false;
      const hasActiveChild = item.children.some((child) => isActiveRoute(child.path));
      const isParentActive = isOpen || hasActiveChild;
      return (
        <div
          key={item.label}
          className="space-y-1 relative"
          onMouseEnter={() => collapsed && handleCollapsedHoverEnter(item.label)}
          onMouseLeave={handleCollapsedHoverLeave}
        >
          <button
            onClick={() => toggleExpanded(item.label)}
            ref={(el) => { if (collapsed && collapsedHover === item.label) collapsedHoverBtnRef.current = el; }}
            className={clsx(
              'flex items-center text-sm font-medium rounded-lg transition-colors w-full',
              collapsed ? 'px-2 py-2 justify-center' : 'px-3 py-2 gap-3 text-left',
              direction === 'rtl' ? 'text-right' : 'text-left',
              collapsed && collapsedHover === item.label
                ? clsx(c.bg, c.text)
                : isParentActive
                  ? c.text
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            )}
          >
            <div className="relative">
              <item.icon className={clsx('h-5 w-5 flex-shrink-0', (isParentActive || (collapsed && collapsedHover === item.label)) ? c.text : '')} />
              {collapsed && (
                <span className={clsx('absolute -bottom-1 flex items-center justify-center rounded-full bg-white dark:bg-gray-900', direction === 'rtl' ? '-left-1' : '-right-1')}>
                  <ChevronDown className={clsx('h-3 w-3 transition-transform', isOpen && 'rotate-180', (isParentActive || (collapsed && collapsedHover === item.label)) ? c.text : 'text-gray-400')} />
                </span>
              )}
            </div>
            {!collapsed && (
              <>
                <span className="flex-1">{t(item.label)}</span>
                <ChevronDown
                  className={clsx(
                    'h-4 w-4 transition-transform duration-200',
                    isOpen && 'rotate-180',
                    isParentActive ? c.text : 'text-gray-400'
                  )}
                />
              </>
            )}
          </button>
          {!collapsed && (
            <div
              className={clsx(
                'overflow-hidden transition-all duration-200',
                direction === 'rtl' ? 'mr-6' : 'ml-6',
                isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              )}
            >
              <div className={clsx('space-y-0.5 pt-1 pb-0.5', direction === 'rtl' ? 'pr-2' : 'pl-2', isParentActive ? clsx(direction === 'rtl' ? 'border-r-2 border-l-0' : 'border-l-2 border-r-0', c.border) : clsx(direction === 'rtl' ? 'border-r-2 border-l-0' : 'border-l-2 border-r-0', 'border-gray-200 dark:border-gray-700'))}>
              {item.children!.map((child) => (
                  <NavLink
                    key={child.path}
                    to={child.path}
                    onClick={(e) => { e.preventDefault(); handleNav(child.path); }}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 px-2.5 py-1.5 text-sm rounded-lg transition-colors',
                        direction === 'rtl' ? (isActive ? 'border-r-2 border-l-0' : 'border-r-2 border-l-0 border-transparent') : (isActive ? 'border-l-2 border-r-0' : 'border-l-2 border-r-0 border-transparent'),
                        isActive
                          ? clsx(c.bg, c.text, c.border)
                          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                      )
                    }
                    style={({ isActive }) => isActive ? {} : { borderColor: 'transparent' }}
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
        onClick={(e) => { e.preventDefault(); handleNav(item.path!); }}
        className={({ isActive }) =>
          clsx(
            'flex items-center text-sm font-medium rounded-lg transition-colors',
            collapsed ? 'px-2 py-2 justify-center' : 'px-3 py-2 gap-3',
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
        'fixed top-0 z-40 flex flex-col h-screen bg-white dark:bg-gray-900 dark:border-gray-800 transition-all duration-300 ease-out no-print',
        collapsed ? 'w-16' : 'w-64',
        direction === 'rtl' ? 'right-0 border-l' : 'left-0 border-r',
        mobile && 'shadow-xl animate-slide-in'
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
            teal: 'bg-teal-400', blue: 'bg-blue-400', sky: 'bg-sky-400', purple: 'bg-purple-400',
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

      {collapsed && collapsedHover && (() => {
        const btn = collapsedHoverBtnRef.current;
        if (!btn) return null;
        const rect = btn.getBoundingClientRect();
        const section = navSections.find(s => s.items.some(i => i.children && i.label === collapsedHover));
        const item = section?.items.find(i => i.children && i.label === collapsedHover);
        if (!item || !section) return null;
        const c = colorMap[section.color];
        return (
          <div
            className="fixed z-50 w-56 bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2"
            style={{
              top: rect.top,
              [direction === 'rtl' ? 'right' : 'left']: direction === 'rtl'
                ? window.innerWidth - rect.left + 8
                : rect.right + 8,
            }}
            onMouseEnter={() => handleCollapsedHoverEnter(collapsedHover!)}
            onMouseLeave={handleCollapsedHoverLeave}
          >
            <div className={clsx('px-3 py-1.5 text-xs font-semibold uppercase tracking-wider', c.text)}>
              {t(item.label)}
            </div>
            <div className="border-t border-gray-100 dark:border-gray-800 my-1" />
            <div className="space-y-0.5 px-1">
              {item.children!.map((child) => (
                <NavLink
                  key={child.path}
                  to={child.path}
                  onClick={(e) => { e.preventDefault(); handleNav(child.path); }}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-2.5 py-1.5 text-sm rounded-lg transition-colors',
                      isActive
                        ? clsx(c.bg, c.text)
                        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                    )
                  }
                  end
                >
                  {({ isActive }) => (
                    <>
                      <child.icon className={clsx('h-4 w-4 flex-shrink-0', isActive && c.text)} />
                      <span>{t(child.label)}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        );
      })()}

      <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <NavLink
          to="/settings"
          onClick={(e) => { e.preventDefault(); handleNav('/settings'); }}
          className={({ isActive }) =>
            clsx(
              'flex items-center text-sm font-medium transition-colors',
              collapsed ? 'px-2 py-3 justify-center' : 'px-3 py-3 gap-3',
              isActive
                ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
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
