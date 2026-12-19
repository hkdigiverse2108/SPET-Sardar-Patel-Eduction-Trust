import { Loader2 } from 'lucide-react';

export function Loader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 16px',
        gap: 10,
        color: 'var(--text-muted)',
      }}
    >
      <Loader2 size={28} style={{ color: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
      <span style={{ fontSize: 13.5, fontWeight: 500 }}>{label}</span>
    </div>
  );
}
