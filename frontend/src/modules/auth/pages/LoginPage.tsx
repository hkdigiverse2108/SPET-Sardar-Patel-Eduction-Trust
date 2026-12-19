import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Input } from '@/common/components/Input';
import { Button } from '@/common/components/Button';
import { isRequired, isValidEmail } from '@/common/utils/validation.utils';

export function LoginPage() {
  const { loginAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isRequired(password)) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await loginAdmin({ email, password });
      showToast(`Welcome back, ${loggedUser.name}`, 'success');
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ textAlign: 'center', marginBottom: 22 }}>
        <PageHeader
          title="Admin Sign In"
          subtitle="Sign in with your administrator credentials"
        />
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input
          label="Email Address"
          type="email"
          placeholder="admin@spet.edu.in"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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
    </div>
  );
}
