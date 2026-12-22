import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Gift,
  Mail,
  MapPin,
  Smartphone,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { isRequired, isValidEmail, isValidIndianMobile } from '@/common/utils/validation.utils';

const EXAM_CATEGORY_OPTIONS = [
  { id: 'UPSC', label: 'UPSC Civil Services', codes: ['UPSC'] },
  { id: 'GPSC', label: 'GPSC Class 1-2 & DySO', codes: ['GPSC'] },
  { id: 'COMBINED', label: 'UPSC + GPSC Combined', codes: ['UPSC', 'GPSC'] },
  { id: 'OTHER', label: 'Other State PSC / SSC', codes: ['OTHER'] },
] as const;

export function SignUpPage() {
  const { signUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<string[]>(['UPSC']);
  const [referralCode, setReferralCode] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleCategoryOption = (id: string) => {
    setSelectedOptions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const nextErrors: Record<string, string> = {};

    if (!isRequired(fullName) || !/^[A-Za-z][A-Za-z .'-]{1,79}$/.test(fullName.trim())) {
      nextErrors.fullName = 'Enter your full name using letters only.';
    }
    if (!isValidIndianMobile(mobile)) {
      nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!isRequired(city) || city.trim().length < 2) {
      nextErrors.city = 'City is required.';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address. Your OTR will be emailed there.';
    }
    if (!isRequired(organization) || organization.trim().length < 2) {
      nextErrors.organization = 'Please enter your organization or Self Study.';
    }
    if (selectedOptions.length === 0) {
      nextErrors.categories = 'Select at least one exam category.';
    }
    if (referralCode.trim() && !/^[A-Za-z0-9-]{4,20}$/.test(referralCode.trim())) {
      nextErrors.referralCode = 'Referral code should look like SPET-AARAV26.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const categoryCodes = Array.from(
      new Set(
        selectedOptions.flatMap(
          (id) => EXAM_CATEGORY_OPTIONS.find((opt) => opt.id === id)?.codes ?? []
        )
      )
    );

    setLoading(true);
    try {
      await signUp({
        name: fullName.trim(),
        mobile: mobile.trim(),
        city: city.trim(),
        email: email.trim().toLowerCase(),
        organization: organization.trim(),
        categories: categoryCodes,
        referralCode: referralCode.trim().toUpperCase() || undefined,
      });

      showToast(
        'OTR ID and verification link sent to your email! Please verify your email before signing in.',
        'success'
      );
      navigate('/login');
    } catch (err: any) {
      setSubmitError(err?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Link
        to="/login"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 12.5,
          fontWeight: 600,
          color: '#6e6a64',
          marginBottom: 14,
        }}
      >
        <ArrowLeft size={14} />
        Back to sign in
      </Link>

      <h1 className="auth-heading">
        Create your <em>OTR account</em>
      </h1>
      <p className="auth-subtitle">
        Register once for Sardar Patel Education Trust. Your OTR ID and login details will be emailed to you.
      </p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label className="auth-label" htmlFor="signup-name">
            Full Name <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <div className={`auth-input-wrap${errors.fullName ? ' is-invalid' : ''}`}>
            <User size={16} className="auth-input-icon" />
            <input
              id="signup-name"
              type="text"
              className="auth-input"
              placeholder="e.g. Aarav Mehta"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          {errors.fullName && (
            <span style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>{errors.fullName}</span>
          )}
        </div>

        <div className="auth-row-2">
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-mobile">
              Mobile Number <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <div className={`auth-input-wrap${errors.mobile ? ' is-invalid' : ''}`}>
              <Smartphone size={16} className="auth-input-icon" />
              <input
                id="signup-mobile"
                type="tel"
                maxLength={10}
                className="auth-input"
                placeholder="10-digit mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            {errors.mobile && (
              <span style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>{errors.mobile}</span>
            )}
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-city">
              City <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <div className={`auth-input-wrap${errors.city ? ' is-invalid' : ''}`}>
              <MapPin size={16} className="auth-input-icon" />
              <input
                id="signup-city"
                type="text"
                className="auth-input"
                placeholder="e.g. Ahmedabad"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            {errors.city && (
              <span style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>{errors.city}</span>
            )}
          </div>
        </div>

        <div className="auth-field">
          <label className="auth-label" htmlFor="signup-email">
            Email Address <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <div className={`auth-input-wrap${errors.email ? ' is-invalid' : ''}`}>
            <Mail size={16} className="auth-input-icon" />
            <input
              id="signup-email"
              type="email"
              className="auth-input"
              placeholder="Your OTR will be emailed here"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {errors.email && (
            <span style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>{errors.email}</span>
          )}
        </div>

        <div className="auth-field">
          <label className="auth-label" htmlFor="signup-org">
            Which organization do you belong to? <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <div className={`auth-input-wrap${errors.organization ? ' is-invalid' : ''}`}>
            <Building2 size={16} className="auth-input-icon" />
            <input
              id="signup-org"
              type="text"
              className="auth-input"
              placeholder="e.g. Sardar Patel Education Trust / Self Study"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
            />
          </div>
          {errors.organization && (
            <span style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>{errors.organization}</span>
          )}
        </div>

        <div className="auth-field">
          <label className="auth-label">
            Exam Category (Select one or multiple) <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {EXAM_CATEGORY_OPTIONS.map((opt) => {
              const active = selectedOptions.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleCategoryOption(opt.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 10,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: active ? '1.5px solid var(--primary)' : '1px solid var(--border-color)',
                    background: active ? 'var(--primary)' : 'var(--bg-surface)',
                    color: active ? '#ffffff' : 'var(--text-primary)',
                  }}
                >
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
          {errors.categories && (
            <span style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>{errors.categories}</span>
          )}
        </div>

        <div className="auth-field">
          <label className="auth-label" htmlFor="signup-ref">
            Referral Code (Optional)
          </label>
          <div className={`auth-input-wrap${errors.referralCode ? ' is-invalid' : ''}`}>
            <Gift size={16} className="auth-input-icon" />
            <input
              id="signup-ref"
              type="text"
              className="auth-input"
              placeholder="e.g. SPET-AARAV26"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
            />
          </div>
          {errors.referralCode && (
            <span style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>{errors.referralCode}</span>
          )}
        </div>

        <button type="submit" className="auth-btn-primary" style={{ marginTop: 6 }} disabled={loading}>
          <span>{loading ? 'Sending OTR Email...' : 'Register & Send OTR to Email'}</span>
          <ArrowRight size={16} />
        </button>

        {submitError && (
          <div className="auth-alert auth-alert--error" style={{ marginTop: 8 }}>
            {submitError}
          </div>
        )}
      </form>
    </div>
  );
}
