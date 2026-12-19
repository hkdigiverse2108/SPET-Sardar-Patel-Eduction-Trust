import { Menu, Moon, Sun, LogOut, UserCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';

export function Header({ onOpenMobileSidebar }: { onOpenMobileSidebar: () => void }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    const isStudent = user?.role === 'student';
    logout();
    navigate(isStudent ? '/student/login' : '/login');
  };

  const roleLabel =
    user?.role === 'super_admin'
      ? 'Super Admin'
      : user?.role === 'sub_admin'
      ? 'Sub-Admin'
      : 'Student';

  return (
    <header className="app-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm mobile-only"
          onClick={onOpenMobileSidebar}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Badge variant={user?.role === 'student' ? 'info' : 'primary'}>{roleLabel}</Badge>
          {user?.otrNumber && (
            <span
              className="desktop-only"
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: 8,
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
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <div
          className="desktop-only"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 10px',
            borderRadius: 10,
            background: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-color)',
          }}
        >
          <UserCircle2 size={18} style={{ color: 'var(--primary)' }} />
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700 }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{user?.email}</div>
          </div>
        </div>

        <Button variant="ghost" size="sm" onClick={handleLogout} leftIcon={<LogOut size={15} />}>
          <span className="desktop-only">Logout</span>
        </Button>
      </div>
    </header>
  );
}
