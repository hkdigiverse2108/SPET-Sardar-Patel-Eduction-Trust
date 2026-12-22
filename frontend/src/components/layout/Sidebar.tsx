import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  LayoutDashboard,
  Users,
  Trophy,
  HelpCircle,
  BookOpen,
  IndianRupee,
  ShieldCheck,
  Tags,
  BarChart3,
  CheckSquare,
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
    { label: 'Live Monitoring', to: '/admin/live-monitoring', icon: <Activity size={18} />, moduleKey: 'dashboard' },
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
    { label: 'My Contest', to: '/student/my-contests', icon: <CheckSquare size={18} /> },
    { label: 'Reports', to: '/student/reports', icon: <BarChart3 size={18} /> },
    { label: 'Courses & Lectures', to: '/student/courses', icon: <BookOpen size={18} /> },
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
            height: 68,
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #ea580c, #f97316)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                flexShrink: 0,
                boxShadow: '0 4px 10px rgba(234, 88, 12, 0.25)',
              }}
            >
              <GraduationCap size={18} />
            </div>
            {!collapsed && (
              <div style={{ overflow: 'hidden' }}>
                <div
                  style={{
                    fontWeight: 800,
                    fontSize: 15.5,
                    letterSpacing: '-0.02em',
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {APP_CONFIG.SHORT_NAME} Portal
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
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
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
              borderRadius: 8,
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
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '14px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {itemsToRender.map((item) => {
            if (item.children) {
              const isAnyChildActive = item.children.some((c) => location.pathname.startsWith(c.to));
              return (
                <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <button
                    type="button"
                    onClick={() => setReportsOpen((p) => !p)}
                    className="sidebar-nav-btn"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: collapsed ? 'center' : 'space-between',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 12,
                      border: 'none',
                      background: isAnyChildActive ? 'var(--bg-sidebar-hover)' : 'transparent',
                      color: isAnyChildActive ? 'var(--text-primary)' : 'var(--text-sidebar)',
                      cursor: 'pointer',
                      fontSize: 13.5,
                      fontWeight: 600,
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {item.icon}
                      {!collapsed && item.label}
                    </span>
                    {!collapsed && (reportsOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />)}
                  </button>

                  {!collapsed && reportsOpen && (
                    <div style={{ paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 2 }}>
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
                            borderRadius: 10,
                            fontSize: 13,
                            fontWeight: isActive ? 600 : 500,
                            background: isActive ? 'var(--bg-sidebar-active)' : 'transparent',
                            color: isActive ? 'var(--text-sidebar-active)' : 'var(--text-sidebar)',
                            transition: 'all 0.16s ease',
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
                  borderRadius: 12,
                  fontSize: 13.5,
                  fontWeight: isActive ? 600 : 500,
                  background: isActive ? 'var(--bg-sidebar-active)' : 'transparent',
                  color: isActive ? 'var(--text-sidebar-active)' : 'var(--text-sidebar)',
                  boxShadow: isActive ? '0 4px 12px rgba(17, 19, 21, 0.12)' : 'none',
                  transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                })}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {!collapsed && (
          <div style={{ padding: '12px' }}>
            <div
              style={{
                padding: '14px',
                borderRadius: 16,
                background: 'linear-gradient(145deg, #181a1f 0%, #2a1d17 100%)',
                color: '#ffffff',
                fontSize: 12,
                boxShadow: '0 8px 20px rgba(17, 19, 21, 0.16)',
              }}
            >
              <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#fb923c' }}>
                {APP_CONFIG.SHORT_NAME} Workspace
              </div>
              <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 4, lineHeight: 1.3 }}>
                {APP_CONFIG.TRUST_NAME}
              </div>
              <div style={{ marginTop: 6, fontSize: 11.5, color: 'rgba(255,255,255,0.68)' }}>
                White-label Portal v1.0
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
