import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { tokenStorage } from '@/common/storage/tokenStorage';
import { cn } from '@/common/utils/common.utils';

export function MainLayout() {
  const [collapsed, setCollapsed] = useState<boolean>(() => tokenStorage.getSidebarCollapsed());
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      tokenStorage.setSidebarCollapsed(next);
      return next;
    });
  };

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={cn('app-main', collapsed && 'sidebar-collapsed')}>
        <Header onOpenMobileSidebar={() => setMobileOpen(true)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
