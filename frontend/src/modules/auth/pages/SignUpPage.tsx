import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Copy, MailCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import { Input } from '@/common/components/Input';
import { Button } from '@/common/components/Button';
import { isRequired, isValidEmail, isValidIndianMobile } from '@/common/utils/validation.utils';

export function SignUpPage() {
  const { signUpStudent } = useAuth();
  const { categories, registerStudentRecord } = useAppData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const activeCategories = categories.filter((c) => c.isActive);

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [selectedCats, setSelectedCats] = useState<string[]>(['UPSC']);
  const [referralCode, setReferralCode] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const [generatedOtr, setGeneratedOtr] = useState<{ otrNumber: string; email: string } | null>(null);

  const toggleCategory = (code: string) => {
    setSelectedCats((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!isRequired(name)) nextErrors.name = 'Full name is required.';
    if (!isValidIndianMobile(mobile)) nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
    if (!isRequired(city)) nextErrors.city = 'City is required.';
    if (!isValidEmail(email)) nextErrors.email = 'Enter a valid email address.';
    if (!isRequired(organization)) nextErrors.organization = 'Organization name is required.';
    if (selectedCats.length === 0) nextErrors.categories = 'Select at least one exam category.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await signUpStudent({
        name,
        mobile,
        city,
        email,
        organization,
        categories: selectedCats,
        referralCode: referralCode.trim() || undefined,
      });

      registerStudentRecord({
        name,
        email: email.trim().toLowerCase(),
        mobile,
        city,
        organization,
        otrNumber: res.otrNumber,
        categories: selectedCats,
      });

      setGeneratedOtr({ otrNumber: res.otrNumber, email: res.user.email });
      showToast('OTR Generated & Sent to your Registered Email!', 'success');
    } finally {
      setLoading(false);
    }
  };

  if (generatedOtr) {
    return (
      <div className="card" style={{ padding: 30, textAlign: 'center' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'var(--success-soft)',
            color: 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px',
          }}
        >
          <MailCheck size={28} />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 800 }}>Registration Successful!</h2>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 6 }}>
          Your permanent One-Time Registration (OTR) number has been sent to{' '}
          <strong>{generatedOtr.email}</strong>. Use this OTR + Email for all future logins.
        </p>

        <div
          style={{
            margin: '22px 0',
            padding: '16px 20px',
            borderRadius: 14,
            background: 'var(--primary-soft)',
            border: '1px dashed var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
              Your Permanent OTR Number
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '0.04em', marginTop: 2 }}>
              {generatedOtr.otrNumber}
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(generatedOtr.otrNumber);
              showToast('OTR copied to clipboard', 'info');
            }}
            leftIcon={<Copy size={14} />}
          >
            Copy
          </Button>
        </div>

        <Button size="lg" onClick={() => navigate('/student/contests')} style={{ width: '100%' }}>
          Enter Student Dashboard (Free Access)
        </Button>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Student OTR Registration</h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 4 }}>
          Create your One-Time Registration (OTR) for free access to Contests & Courses.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input
          label="Full Name"
          placeholder="e.g. Aarav Mehta"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          required
        />

        <div className="grid-2" style={{ gap: 12 }}>
          <Input
            label="Mobile Number"
            placeholder="10-digit mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            error={errors.mobile}
            required
          />
          <Input
            label="City"
            placeholder="e.g. Ahmedabad"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            error={errors.city}
            required
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          placeholder="Your OTR will be emailed here"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />

        <Input
          label="Which organization do you belong to?"
          placeholder="e.g. Sardar Patel Education Trust / Self Study"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          error={errors.organization}
          required
        />

        <div className="form-field">
          <span className="form-label">
            Exam Category (Select one or multiple) <span style={{ color: 'var(--danger)' }}>*</span>
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {activeCategories.map((cat) => {
              const selected = selectedCats.includes(cat.code);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.code)}
                  className={selected ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                >
                  {selected && <CheckCircle2 size={14} />}
                  {cat.name}
                </button>
              );
            })}
          </div>
          {errors.categories && <span className="form-error">{errors.categories}</span>}
        </div>

        <Input
          label="Referral Code (Optional)"
          placeholder="e.g. SPET-AARAV26"
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value)}
        />

        <Button type="submit" size="lg" loading={loading} style={{ marginTop: 6 }}>
          Complete Sign Up & Generate OTR
        </Button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13.5, color: 'var(--text-secondary)' }}>
        Already have an OTR?{' '}
        <Link to="/student/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
          Sign In with OTR
        </Link>
      </div>
    </div>
  );
}
