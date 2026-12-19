import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        padding: '36px 20px',
        gap: 10,
        borderColor: 'var(--danger)',
      }}
    >
      <AlertTriangle size={28} style={{ color: 'var(--danger)' }} />
      <h4 style={{ fontSize: 15, fontWeight: 700 }}>{title}</h4>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 420 }}>{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
