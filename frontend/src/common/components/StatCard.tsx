import type { ReactNode } from 'react';
import { cn } from '@/common/utils/common.utils';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  accentColor?: string;
  trend?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accentColor = 'var(--primary)',
  trend,
}: StatCardProps) {
  return (
    <div className={cn('card', 'card-hover')} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>{title}</span>
        <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>{value}</span>
        {(subtitle || trend) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            {trend && <span style={{ color: 'var(--success)', fontWeight: 700 }}>{trend}</span>}
            {subtitle && <span style={{ color: 'var(--text-muted)' }}>{subtitle}</span>}
          </div>
        )}
      </div>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 12,
          background: `${accentColor}18`,
          color: accentColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
    </div>
  );
}
