import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  CheckSquare,
  MapPin,
  PieChart,
  TrendingUp,
} from 'lucide-react';
import { useAppData } from '@/context/AppDataContext';

const REPORT_TABS = [
  { label: 'Overview Report', to: '/student/reports/overview', icon: PieChart },
  { label: 'Summary Report', to: '/student/reports/summary', icon: BarChart3 },
  { label: 'Competitor Analysis', to: '/student/reports/competitor', icon: TrendingUp },
  { label: 'Solution Screen', to: '/student/reports/solutions', icon: CheckSquare },
  { label: 'Mistake Map Report', to: '/student/reports/mistake-map', icon: MapPin },
];

export function StudentReportsLayout() {
  const navigate = useNavigate();
  const { activeResult } = useAppData();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <button
          type="button"
          onClick={() => navigate('/student/my-contests?tab=past')}
          className="btn btn-secondary btn-sm"
          title={`Back to Past Tests (${activeResult.contestTitle})`}
        >
          <ArrowLeft size={14} /> Back to Past Tests
        </button>
      </div>

      <div
        className="card"
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        {REPORT_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              style={({ isActive }) => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 12px',
                borderRadius: 8,
                fontSize: 12.5,
                fontWeight: 700,
                textDecoration: 'none',
                background: isActive ? 'var(--primary)' : 'var(--bg-surface-alt)',
                color: isActive ? '#ffffff' : 'var(--text-secondary)',
                border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-color)',
              })}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </div>

      <Outlet />
    </div>
  );
}
