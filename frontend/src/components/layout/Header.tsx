import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Moon, Sun, LogOut, UserCircle2, Search, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import type { AdminModuleKey } from '@/common/types/common.types';

interface QuickRoute {
  label: string;
  section: string;
  to: string;
  moduleKey?: AdminModuleKey;
}

const ADMIN_QUICK_ROUTES: QuickRoute[] = [
  { label: 'Overview Dashboard', section: 'Analytics', to: '/admin/dashboard', moduleKey: 'dashboard' },
  { label: 'Students & Signups', section: 'Directory', to: '/admin/users', moduleKey: 'users' },
  { label: 'Exam Categories', section: 'Setup', to: '/admin/categories', moduleKey: 'categories' },
  { label: 'Contest Management', section: 'Exams', to: '/admin/contests', moduleKey: 'contests' },
  { label: 'Question Bank & AI', section: 'Content', to: '/admin/questions', moduleKey: 'questions' },
  { label: 'Course & Lectures', section: 'Learning', to: '/admin/courses', moduleKey: 'courses' },
  { label: 'Finance & Billing', section: 'Billing', to: '/admin/finance', moduleKey: 'finance' },
  { label: 'Sub-Admin Access', section: 'Permissions', to: '/admin/sub-admins', moduleKey: 'sub_admins' },
];

const STUDENT_QUICK_ROUTES: QuickRoute[] = [
  { label: 'Contest Hub (All)', section: 'Exams', to: '/student/contests' },
  { label: 'Courses & Lectures', section: 'Learning', to: '/student/courses' },
  { label: 'Overview Report', section: 'Reports', to: '/student/reports/overview' },
  { label: 'Summary Report', section: 'Reports', to: '/student/reports/summary' },
  { label: 'Competitor Analysis', section: 'Reports', to: '/student/reports/competitor' },
  { label: 'Solution Screen', section: 'Reports', to: '/student/reports/solutions' },
  { label: 'Mistake Map Report', section: 'Reports', to: '/student/reports/mistake-map' },
];

export function Header({ onOpenMobileSidebar }: { onOpenMobileSidebar: () => void }) {
  const { user, logout, hasModuleAccess } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const availableRoutes = useMemo(() => {
    if (user?.role === 'student') return STUDENT_QUICK_ROUTES;
    return ADMIN_QUICK_ROUTES.filter((r) => !r.moduleKey || hasModuleAccess(r.moduleKey));
  }, [user?.role, hasModuleAccess]);

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return availableRoutes;
    return availableRoutes.filter(
      (r) => r.label.toLowerCase().includes(q) || r.section.toLowerCase().includes(q)
    );
  }, [availableRoutes, query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        inputRef.current?.blur();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel =
    user?.role === 'super_admin'
      ? 'Super Admin'
      : user?.role === 'sub_admin'
      ? 'Sub-Admin'
      : 'Student';

  return (
    <header className="app-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm mobile-only"
          onClick={onOpenMobileSidebar}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div
          ref={searchRef}
          className="desktop-only"
          style={{ position: 'relative', width: '100%', maxWidth: 340 }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              height: 38,
              padding: '0 12px',
              borderRadius: 999,
              background: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-color)',
            }}
          >
            <Search size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search anything..."
              aria-label="Quick navigation search"
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: 'var(--text-primary)',
                fontSize: 13,
                minWidth: 0,
              }}
            />
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--text-muted)',
                padding: '2px 7px',
                borderRadius: 999,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
              }}
            >
              ⌘ K
            </span>
          </div>

          {searchOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                right: 0,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 16,
                boxShadow: 'var(--shadow-lg)',
                padding: 6,
                zIndex: 50,
                maxHeight: 280,
                overflowY: 'auto',
              }}
            >
              {filteredRoutes.length === 0 ? (
                <div style={{ padding: '10px 12px', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  No matching pages found.
                </div>
              ) : (
                filteredRoutes.map((route) => (
                  <button
                    key={route.to}
                    type="button"
                    onClick={() => {
                      navigate(route.to);
                      setSearchOpen(false);
                      setQuery('');
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: 10,
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontSize: 13,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--bg-hover)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{route.label}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{route.section}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Badge variant={user?.role === 'student' ? 'info' : 'primary'}>{roleLabel}</Badge>
          {user?.otrNumber && (
            <span
              className="desktop-only"
              style={{
                fontSize: 12,
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
              }}
            >
              {user.otrNumber}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          type="button"
          onClick={toggleTheme}
          className="btn btn-secondary btn-sm"
          aria-label="Toggle theme"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          style={{ borderRadius: 999, width: 36, height: 36, padding: 0 }}
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm desktop-only"
          aria-label="Notifications"
          onClick={() => navigate(user?.role === 'student' ? '/student/contests' : '/admin/contests')}
          style={{ borderRadius: 999, width: 36, height: 36, padding: 0, position: 'relative' }}
        >
          <Bell size={15} />
          <span
            style={{
              position: 'absolute',
              top: 7,
              right: 8,
              width: 7,
              height: 7,
              borderRadius: 999,
              background: '#ea580c',
              border: '1.5px solid var(--bg-surface)',
            }}
          />
        </button>

        <div
          className="desktop-only"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            padding: '4px 12px 4px 6px',
            borderRadius: 999,
            background: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-color)',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 999,
              background: '#111315',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UserCircle2 size={17} />
          </div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700 }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{roleLabel}</div>
          </div>
        </div>

        <Button variant="ghost" size="sm" onClick={handleLogout} leftIcon={<LogOut size={15} />}>
          <span className="desktop-only">Logout</span>
        </Button>
      </div>
    </header>
  );
}
