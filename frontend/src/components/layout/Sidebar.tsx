import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Trophy,
  HelpCircle,
  BookOpen,
  IndianRupee,
  ShieldCheck,
  Tags,
  BarChart3,
  PieChart,
  TrendingUp,
  CheckSquare,
  MapPin,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { AdminModuleKey } from '@/common/types/common.types';
import { APP_CONFIG } from '@/common/constants/app.constants';
import { cn } from '@/common/utils/common.utils';

interface NavItem {
  label: string;
  to?: string;
  icon: ReactNode;
  moduleKey?: AdminModuleKey;
  children?: { label: string; to: string; icon: ReactNode }[];
}

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { user, hasModuleAccess } = useAuth();
  const location = useLocation();
  const [reportsOpen, setReportsOpen] = useState(true);

  const isStudent = user?.role === 'student';

  const adminNav: NavItem[] = [
    { label: 'Dashboard', to: '/admin/dashboard', icon: <LayoutDashboard size={18} />, moduleKey: 'dashboard' },
    { label: 'Students & Signups', to: '/admin/users', icon: <Users size={18} />, moduleKey: 'users' },
    { label: 'Exam Categories', to: '/admin/categories', icon: <Tags size={18} />, moduleKey: 'categories' },
    { label: 'Contest Management', to: '/admin/contests', icon: <Trophy size={18} />, moduleKey: 'contests' },
    { label: 'Question Bank & AI', to: '/admin/questions', icon: <HelpCircle size={18} />, moduleKey: 'questions' },
    { label: 'Course & Lectures', to: '/admin/courses', icon: <BookOpen size={18} />, moduleKey: 'courses' },
    { label: 'Finance & Billing', to: '/admin/finance', icon: <IndianRupee size={18} />, moduleKey: 'finance' },
    { label: 'Sub-Admin Access', to: '/admin/sub-admins', icon: <ShieldCheck size={18} />, moduleKey: 'sub_admins' },
  ];

  const studentNav: NavItem[] = [
    { label: 'Contest Hub (All)', to: '/student/contests', icon: <Trophy size={18} /> },
    { label: 'Courses & Lectures', to: '/student/courses', icon: <BookOpen size={18} /> },
    {
      label: 'Exam Reports',
      icon: <BarChart3 size={18} />,
      children: [
        { label: 'Overview Report', to: '/student/reports/overview', icon: <PieChart size={16} /> },
        { label: 'Summary Report', to: '/student/reports/summary', icon: <BarChart3 size={16} /> },
        { label: 'Competitor Analysis', to: '/student/reports/competitor', icon: <TrendingUp size={16} /> },
        { label: 'Solution Screen', to: '/student/reports/solutions', icon: <CheckSquare size={16} /> },
        { label: 'Mistake Map Report', to: '/student/reports/mistake-map', icon: <MapPin size={16} /> },
      ],
    },
  ];

  const visibleAdminNav = adminNav.filter(
    (item) => !item.moduleKey || hasModuleAccess(item.moduleKey)
  );

  const itemsToRender = isStudent ? studentNav : visibleAdminNav;

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            zIndex: 35,
          }}
        />
      )}
      <aside className={cn('app-sidebar', collapsed && 'collapsed', mobileOpen && 'mobile-open')}>
        <div
          style={{
            height: 64,
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                flexShrink: 0,
              }}
            >
              <GraduationCap size={19} />
            </div>
            {!collapsed && (
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: '#fff', whiteSpace: 'nowrap' }}>
                  {APP_CONFIG.SHORT_NAME} Portal
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                  by {APP_CONFIG.WHITE_LABEL_PARTNER}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="desktop-only"
            aria-label="Toggle sidebar"
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="mobile-only"
            aria-label="Close sidebar"
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '14px 10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {itemsToRender.map((item) => {
            if (item.children) {
              const isAnyChildActive = item.children.some((c) => location.pathname.startsWith(c.to));
              return (
                <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <button
                    type="button"
                    onClick={() => setReportsOpen((p) => !p)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: collapsed ? 'center' : 'space-between',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: 'none',
                      background: isAnyChildActive ? 'rgba(255,255,255,0.06)' : 'transparent',
                      color: isAnyChildActive ? '#fff' : 'var(--text-sidebar)',
                      cursor: 'pointer',
                      fontSize: 13.5,
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {item.icon}
                      {!collapsed && item.label}
                    </span>
                    {!collapsed && (reportsOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />)}
                  </button>

                  {!collapsed && reportsOpen && (
                    <div style={{ paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          onClick={onCloseMobile}
                          style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '8px 12px',
                            borderRadius: 8,
                            fontSize: 13,
                            fontWeight: isActive ? 600 : 500,
                            background: isActive ? 'var(--bg-sidebar-active)' : 'transparent',
                            color: isActive ? 'var(--text-sidebar-active)' : 'var(--text-sidebar)',
                          })}
                        >
                          {child.icon}
                          <span>{child.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to!}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  gap: 11,
                  padding: '10px 12px',
                  borderRadius: 10,
                  fontSize: 13.5,
                  fontWeight: isActive ? 600 : 500,
                  background: isActive ? 'var(--bg-sidebar-active)' : 'transparent',
                  color: isActive ? 'var(--text-sidebar-active)' : 'var(--text-sidebar)',
                })}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {!collapsed && (
          <div
            style={{
              padding: 14,
              borderTop: '1px solid rgba(255,255,255,0.08)',
              fontSize: 11.5,
              color: '#94a3b8',
            }}
          >
            <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{APP_CONFIG.TRUST_NAME}</div>
            <div style={{ marginTop: 2 }}>White-label Platform v1.0</div>
          </div>
        )}
      </aside>
    </>
  );
}
