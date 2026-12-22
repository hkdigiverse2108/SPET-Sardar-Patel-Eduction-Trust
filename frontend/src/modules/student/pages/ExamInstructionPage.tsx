import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  CheckSquare,
  Eye,
  Flame,
  Languages,
  Lightbulb,
  ListX,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { useAppData } from '@/context/AppDataContext';

type ExamLang = 'en' | 'secondary';

const STRATEGY_ITEMS = [
  {
    id: '100_sure',
    label: '100% Sure',
    icon: CheckSquare,
    gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    description:
      "Confident about your answer? Select this when you're absolutely certain it's correct!",
  },
  {
    id: 'logic_play',
    label: 'Logic Play',
    icon: Lightbulb,
    gradient: 'linear-gradient(135deg, #e11d48 0%, #be123c 100%)',
    description:
      'Use elimination or aptitude techniques to solve the question! Click here to showcase your tactical skills!',
  },
  {
    id: 'intuition',
    label: 'Intuition Hit',
    icon: Eye,
    gradient: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    description:
      'Trusting your gut? Select this when you feel the answer is in your reach, even without full certainty!',
  },
  {
    id: 'blind_fire',
    label: 'Blind Fire',
    icon: Flame,
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)',
    description:
      "Taking a wild guess? Choose this when you're answering without any clue!",
  },
  {
    id: 'fear_driver_skip',
    label: 'Fear - Driver Skip',
    icon: ShieldAlert,
    gradient: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
    description:
      '"Want to attempt but afraid of taking the risk? " using this will help you to decide if you should be bolder or if skipping is the safer choice! & No mark deduction or gain in this button',
  },
  {
    id: 'skip',
    label: 'Skip',
    icon: ListX,
    gradient: 'linear-gradient(135deg, #9333ea 0%, #7e22ce 100%)',
    description:
      '"Not feeling this one? Click to skip and move to the next question"',
  },
] as const;

export function ExamInstructionPage() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const { contests } = useAppData();

  const contest = contests.find((c) => c.id === contestId) ?? contests[0];
  const secondaryLangLabel = contest?.categoryCode === 'GPSC' ? 'Gujarati' : 'Hindi';

  // Default language is English ('en')
  const [selectedLang, setSelectedLang] = useState<ExamLang>('en');

  const handleStartExam = () => {
    const targetContestId = contest?.id ?? 'cnt-mega-1';
    navigate(`/student/exam/${targetContestId}/live?lang=${selectedLang}`, {
      state: { lang: selectedLang },
    });
  };

  return (
    <div
      style={{
        maxWidth: 1040,
        margin: '0 auto',
        paddingBottom: 28,
      }}
    >
      <div
        className="card"
        style={{
          padding: '24px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            paddingBottom: 14,
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 4,
                height: 22,
                borderRadius: 4,
                background: '#1e3a8a',
                display: 'inline-block',
              }}
            />
            <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: '#0f172a' }}>
              Exam Instructions
            </h1>
          </div>
          {contest?.title && (
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>
              {contest.title}
            </span>
          )}
        </div>

        {/* 1. Practice Actively Label Each Statement True Or False! */}
        <section style={{ paddingBottom: 22, borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 14px' }}>
            1. Practice Actively Label Each Statement True Or False!
          </h2>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              flexWrap: 'wrap',
              padding: '14px 18px',
              borderRadius: 12,
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.05)',
              maxWidth: 520,
              width: '100%',
            }}
          >
            <span style={{ fontSize: 13.5, color: '#1e293b', flex: 1, minWidth: 220, lineHeight: 1.45 }}>
              1. Both Statement-1 and statement-2 are correct and Statement-2 explains Statement-1
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <span
                  style={{
                    position: 'absolute',
                    right: 'calc(100% + 8px)',
                    whiteSpace: 'nowrap',
                    background: '#dcfce7',
                    color: '#166534',
                    fontSize: 11.5,
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: 8,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                  }}
                >
                  Click if statement is True
                </span>
                <span
                  aria-label="True"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: '#f59e0b',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check size={13} strokeWidth={3} />
                </span>
              </div>

              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <span
                  aria-label="False"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: '#ef4444',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={13} strokeWidth={3} />
                </span>
                <span
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    whiteSpace: 'nowrap',
                    background: '#fee2e2',
                    color: '#991b1b',
                    fontSize: 11.5,
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: 8,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                    zIndex: 1,
                  }}
                >
                  Click if statement is False
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Improve accuracy : use the elimination icon for 50-50 or 33-33-33! */}
        <section style={{ paddingBottom: 28, borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 14px' }}>
            2. Improve accuracy : use the elimination icon for 50-50 or 33-33-33!
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 16,
            }}
          >
            {/* Active option with elimination icon */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '14px 16px',
                  borderRadius: 12,
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  minHeight: 68,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      border: '1.5px solid #64748b',
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: 13.5, color: '#1e293b', lineHeight: 1.4 }}>
                    Both Statement-1 and statement-2 are correct and Statement-2 explains Statement-1
                  </span>
                </div>
                <XCircle size={18} style={{ color: '#ef4444', flexShrink: 0 }} />
              </div>

              <div
                style={{
                  position: 'absolute',
                  right: 12,
                  top: 'calc(100% + 6px)',
                  background: '#fee2e2',
                  color: '#991b1b',
                  fontSize: 11.5,
                  fontWeight: 600,
                  padding: '5px 10px',
                  borderRadius: 8,
                  boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                  maxWidth: 210,
                  lineHeight: 1.35,
                  zIndex: 1,
                }}
              >
                Click if you want to eliminate option
              </div>
            </div>

            {/* Eliminated option */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '14px 16px',
                borderRadius: 12,
                background: '#fff5f5',
                border: '1.5px solid #ef4444',
                minHeight: 68,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: '1.5px solid #94a3b8',
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: 13.5,
                    color: '#ef4444',
                    textDecoration: 'line-through',
                    lineHeight: 1.4,
                  }}
                >
                  Statement-1 is incorrect, but statement-2 is correct
                </span>
              </div>
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: '#ef4444',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <X size={12} strokeWidth={3} />
              </span>
            </div>
          </div>
        </section>

        {/* 3. Strategize Your Answers: Button Actions Explained */}
        <section style={{ paddingBottom: 22, borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px' }}>
            3. Strategize Your Answers: Button Actions Explained
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
              gap: '16px 24px',
            }}
          >
            {STRATEGY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      minWidth: 132,
                      padding: '9px 14px',
                      borderRadius: 999,
                      background: item.gradient,
                      color: '#ffffff',
                      fontSize: 12.5,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      boxShadow: '0 4px 10px rgba(15, 23, 42, 0.14)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={14} />
                    <span>{item.label}</span>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      fontSize: 12.5,
                      color: '#334155',
                      lineHeight: 1.45,
                      boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                    }}
                  >
                    {item.description}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. "2X The Stakes, 2X The Thrill!" */}
        <section style={{ paddingBottom: 22, borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px' }}>
            4. &quot;2X The Stakes, 2X The Thrill!&quot;
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', display: 'inline-flex' }}>
              <span
                style={{
                  padding: '8px 14px',
                  borderRadius: 999,
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#334155',
                }}
              >
                Question : 01
              </span>
              <span
                style={{
                  position: 'absolute',
                  top: -9,
                  right: -8,
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: '#1d4ed8',
                  color: '#ffffff',
                  fontSize: 10.5,
                  fontWeight: 800,
                }}
              >
                2X
              </span>
            </div>

            <div
              style={{
                padding: '10px 16px',
                borderRadius: 10,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                fontSize: 13,
                color: '#334155',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
              }}
            >
              Answer correctly: Earn double marks. Answer wrong: Lose double marks.
            </div>
          </div>
        </section>

        {/* 5. You Can Change Language */}
        <section>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 12px' }}>
            5. You Can Change Language
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
            <span
              style={{
                background: '#fee2e2',
                color: '#991b1b',
                fontSize: 11.5,
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: 8,
              }}
            >
              English / {secondaryLangLabel}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: '#1e293b',
                }}
              >
                <Languages size={16} style={{ color: '#1e3a8a' }} />
                Language
              </span>

              <div
                role="group"
                aria-label="Select quiz language"
                style={{
                  display: 'inline-flex',
                  padding: 3,
                  borderRadius: 999,
                  background: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedLang('en')}
                  style={{
                    padding: '5px 16px',
                    borderRadius: 999,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 12.5,
                    fontWeight: 700,
                    background: selectedLang === 'en' ? '#1e3a8a' : 'transparent',
                    color: selectedLang === 'en' ? '#ffffff' : '#475569',
                    transition: 'all 0.15s ease',
                  }}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedLang('secondary')}
                  style={{
                    padding: '5px 16px',
                    borderRadius: 999,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 12.5,
                    fontWeight: 700,
                    background: selectedLang === 'secondary' ? '#1e3a8a' : 'transparent',
                    color: selectedLang === 'secondary' ? '#ffffff' : '#475569',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {secondaryLangLabel}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Action */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            paddingTop: 8,
          }}
        >
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/student/contests')}
          >
            Back to Contests
          </button>

          <button
            type="button"
            onClick={handleStartExam}
            style={{
              minWidth: 124,
              padding: '10px 26px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              fontSize: 13.5,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: '#ffffff',
              background: 'linear-gradient(135deg, #1e3a8a 0%, #d97706 100%)',
              boxShadow: '0 4px 14px rgba(30, 58, 138, 0.25)',
            }}
          >
            NEXT
          </button>
        </div>
      </div>
    </div>
  );
}
