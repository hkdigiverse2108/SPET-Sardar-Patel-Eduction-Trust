import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { X } from 'lucide-react';
import '@/modules/auth/auth.css';

type InfoModalKey = 'support' | 'privacy' | 'accessibility' | null;

const INFO_CONTENT: Record<Exclude<InfoModalKey, null>, { title: string; body: string }> = {
  support: {
    title: 'IT Support',
    body: 'For login issues, forgotten passwords, or One-Time Registration (OTR) assistance, contact the Sardar Patel Education Trust IT desk at support@spet.edu.in or visit the administrative office during working hours (Mon–Sat, 9:00 AM – 6:00 PM).',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'Your registration details, email, mobile number, and enrollment records are used solely for administering exams, OTR identity verification, and academic portal services under Sardar Patel Education Trust. We never sell or share your personal information with third parties.',
  },
  accessibility: {
    title: 'Accessibility',
    body: 'The SPET Education Portal is designed to support keyboard navigation, clear color contrast, readable typography, and responsive screen layouts across desktop and mobile devices. Reach out to support@spet.edu.in if you need accessibility accommodations.',
  },
};

function CrestIcon() {
  return (
    <svg
      className="auth-hero-crest"
      viewBox="0 0 36 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M18 2.2L4.2 7.2V18.4C4.2 27.2 10.1 34.4 18 37.8C25.9 34.4 31.8 27.2 31.8 18.4V7.2L18 2.2Z"
        stroke="#E4C882"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M11 14.5C13.4 14.5 15.8 15.1 18 16.5C20.2 15.1 22.6 14.5 25 14.5V24.6C22.6 24.6 20.2 25.2 18 26.6C15.8 25.2 13.4 24.6 11 24.6V14.5Z"
        stroke="#E4C882"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M18 16.5V26.6"
        stroke="#E4C882"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AuthLayout() {
  const [activeInfo, setActiveInfo] = useState<InfoModalKey>(null);

  return (
    <div className="auth-split-shell">
      <aside className="auth-hero" aria-label="Sardar Patel Education Trust Campus">
        <Link to="/login" className="auth-hero-brand">
          <CrestIcon />
          <div className="auth-hero-brand-text">
            <span className="auth-hero-brand-name">SPET</span>
            <span className="auth-hero-brand-sub">Sardar Patel Education Trust</span>
          </div>
        </Link>
      </aside>

      <main className="auth-panel">
        <div className="auth-form-container">
          <Outlet />

          <footer className="auth-footer" aria-label="Portal support links">
            <button
              type="button"
              className="auth-footer-btn"
              onClick={() => setActiveInfo('support')}
            >
              IT support
            </button>
            <span className="auth-footer-dot" aria-hidden="true">•</span>
            <button
              type="button"
              className="auth-footer-btn"
              onClick={() => setActiveInfo('privacy')}
            >
              Privacy
            </button>
            <span className="auth-footer-dot" aria-hidden="true">•</span>
            <button
              type="button"
              className="auth-footer-btn"
              onClick={() => setActiveInfo('accessibility')}
            >
              Accessibility
            </button>
          </footer>
        </div>
      </main>

      {activeInfo && (
        <div
          className="auth-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveInfo(null)}
        >
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <h3 className="auth-modal-title">{INFO_CONTENT[activeInfo].title}</h3>
              <button
                type="button"
                className="auth-input-action"
                onClick={() => setActiveInfo(null)}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>
            <p className="auth-modal-body">{INFO_CONTENT[activeInfo].body}</p>
            <button
              type="button"
              className="auth-btn-primary"
              onClick={() => setActiveInfo(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
