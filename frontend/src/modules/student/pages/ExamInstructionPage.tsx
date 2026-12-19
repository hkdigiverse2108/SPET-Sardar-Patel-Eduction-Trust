import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, FileText, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { useAppData } from '@/context/AppDataContext';

export function ExamInstructionPage() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const { contests } = useAppData();
  const [agreed, setAgreed] = useState(false);

  const contest = contests.find((c) => c.id === contestId) ?? contests[0];

  return (
    <div style={{ maxWidth: 880, margin: '0 auto' }}>
      <PageHeader
        title="Exam Instructions"
        subtitle={contest?.title}
        breadcrumbs={[
          { label: 'Contests', to: '/student/contests' },
          { label: 'Instruction Page' },
        ]}
      />

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Badge variant="primary">{contest?.categoryCode}</Badge>
          <Badge variant="info">
            <Clock size={12} /> {contest?.durationMinutes} Minutes
          </Badge>
          <Badge variant="neutral">
            <FileText size={12} /> {contest?.questionCount} Questions
          </Badge>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>How to Use the Interactive Question Panel</h3>
          <div
            style={{
              display: 'grid',
              gap: 10,
              fontSize: 13.5,
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Statement / Pair Right-Wrong Toggles:</strong> Each statement or pair has ✓ (Right) and ✗ (Wrong)
                buttons for your rough elimination. Selecting one automatically greys out the other; you can toggle anytime.
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Option Strike-Out (50-50 Elimination):</strong> Click the ✕ button next to any option (A, B, C, D)
                to strike it out visually while deciding.
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>6 Confidence Tags:</strong> Tag each answer (100% Sure, 50-50 Logic, Educated Guess, etc.)
                to unlock deep accuracy analytics in your Overview Report.
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <ShieldAlert size={18} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Language Switcher:</strong> Switch live between English & Hindi (UPSC) or English & Gujarati (GPSC)
                at any moment during the exam.
              </span>
            </div>
          </div>
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 14px',
            borderRadius: 10,
            background: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-color)',
            cursor: 'pointer',
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            style={{ width: 16, height: 16 }}
          />
          I have read all instructions and am ready to begin the exam.
        </label>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <Button variant="secondary" onClick={() => navigate('/student/contests')}>
            Back to Contests
          </Button>
          <Button
            size="lg"
            disabled={!agreed}
            rightIcon={<ArrowRight size={16} />}
            onClick={() => navigate(`/student/exam/${contest?.id ?? 'cnt-mega-1'}/live`)}
          >
            Start Exam Now
          </Button>
        </div>
      </div>
    </div>
  );
}
