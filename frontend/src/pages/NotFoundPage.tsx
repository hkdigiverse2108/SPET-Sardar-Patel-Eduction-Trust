import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/common/components/Button';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 24,
      }}
    >
      <div style={{ fontSize: 64, fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>404</div>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 12 }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', marginTop: 6, maxWidth: 400 }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Button
        style={{ marginTop: 20 }}
        onClick={() => navigate('/')}
        leftIcon={<ArrowLeft size={16} />}
      >
        Back to Home
      </Button>
    </div>
  );
}
