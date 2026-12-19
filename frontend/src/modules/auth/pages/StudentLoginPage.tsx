import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Input } from '@/common/components/Input';
import { Button } from '@/common/components/Button';
import { isRequired, isValidEmail } from '@/common/utils/validation.utils';

export function StudentLoginPage() {
  const { loginStudentOtr } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [otrNumber, setOtrNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid registered email address.');
      return;
    }
    if (!isRequired(otrNumber)) {
      setError('Please enter your permanent OTR number.');
      return;
    }

    setLoading(true);
    try {
      await loginStudentOtr({ email, otrNumber });
      showToast('Signed in successfully!', 'success');
      navigate('/student/contests');
    } catch (err: any) {
      setError(err?.message || 'Invalid Email or OTR Number.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ textAlign: 'center', marginBottom: 22 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Student Sign In</h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 4 }}>
          Enter your registered Email Address and permanent OTR Number
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input
          label="Registered Email Address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label="One-Time Registration (OTR) Number"
          placeholder="e.g. OTR-UPSC-26-482910"
          value={otrNumber}
          onChange={(e) => setOtrNumber(e.target.value)}
          hint="Your permanent OTR was emailed to you upon signup."
          required
        />

        {error && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 8,
              background: 'var(--danger-soft)',
              color: 'var(--danger)',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        <Button type="submit" size="lg" loading={loading} style={{ marginTop: 4 }}>
          Sign In
        </Button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 18, fontSize: 13.5, color: 'var(--text-secondary)' }}>
        New Student?{' '}
        <Link to="/student/signup" style={{ color: 'var(--primary)', fontWeight: 700 }}>
          Register & Get Your OTR Number
        </Link>
      </div>
    </div>
  );
}
