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
    <div
      className={cn('card', 'card-hover')}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 14,
        borderRadius: 20,
        padding: '20px 22px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${accentColor}, ${accentColor}55)`,
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>{title}</span>
        <span
          style={{
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            fontVariantNumeric: 'tabular-nums',
            lineHeight: 1.12,
          }}
        >
          {value}
        </span>
        {(subtitle || trend) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, flexWrap: 'wrap', marginTop: 2 }}>
            {trend && (
              <span
                style={{
                  color: '#059669',
                  background: 'rgba(16, 185, 129, 0.12)',
                  padding: '2px 8px',
                  borderRadius: 999,
                  fontWeight: 700,
                  fontSize: 11.5,
                }}
              >
                {trend}
              </span>
            )}
            {subtitle && <span style={{ color: 'var(--text-muted)' }}>{subtitle}</span>}
          </div>
        )}
      </div>
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
          color: '#ffffff',
          boxShadow: `0 6px 14px ${accentColor}33`,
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
