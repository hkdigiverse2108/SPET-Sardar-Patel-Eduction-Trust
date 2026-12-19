import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { useAppData } from '@/context/AppDataContext';
import { MISTAKE_REASONS } from '@/common/constants/app.constants';

export function MistakeMapReportPage() {
  const { activeResult } = useAppData();
  const navigate = useNavigate();

  const wrongQuestions = activeResult.questions.filter((q) => {
    const att = activeResult.attempts[q.id];
    return att?.selectedOption && att.selectedOption !== q.correctOption;
  });

  const reasonCounts = MISTAKE_REASONS.map((reason) => {
    const matching = wrongQuestions.filter(
      (q) => activeResult.attempts[q.id]?.mistakeReason === reason.id
    );
    const pct = wrongQuestions.length ? Math.round((matching.length / wrongQuestions.length) * 100) : 0;
    return { ...reason, count: matching.length, pct, questions: matching };
  });

  return (
    <div>
      <PageHeader
        title="Mistake Map Report"
        subtitle="Diagnose why marks were lost across Silly Mistakes, Concept Gaps, Revision, or Out-of-Material"
        breadcrumbs={[{ label: 'Reports' }, { label: 'Mistake Map Report' }]}
        actions={
          <Button variant="secondary" size="sm" onClick={() => navigate('/student/reports/solutions')}>
            Tag More Mistakes in Solutions
          </Button>
        }
      />

      <div className="grid-stats" style={{ marginBottom: 22 }}>
        {reasonCounts.map((item) => (
          <div key={item.id} className="card" style={{ borderTop: `4px solid ${item.color}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: item.color }}>{item.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, margin: '6px 0' }}>
              {item.count} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>({item.pct}%)</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.description}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
          Wrong Questions & Root Cause ({wrongQuestions.length} total wrong)
        </h3>
        {wrongQuestions.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
            No wrong answers in this exam! Great accuracy.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {wrongQuestions.map((q) => {
              const reasonId = activeResult.attempts[q.id]?.mistakeReason;
              const reasonObj = MISTAKE_REASONS.find((r) => r.id === reasonId);
              return (
                <div
                  key={q.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-surface-alt)',
                    border: '1px solid var(--border-color)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{q.titleEn}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {q.subject} • {q.subTopic}
                    </div>
                  </div>
                  <Badge variant={reasonObj ? 'warning' : 'neutral'}>
                    {reasonObj ? reasonObj.label : 'Untagged — Tag in Solutions'}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
