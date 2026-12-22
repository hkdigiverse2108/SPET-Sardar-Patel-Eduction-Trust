import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/common/components/Badge';
import { useAppData } from '@/context/AppDataContext';
import '../student.css';

export function CompetitorAnalysisPage() {
  const { activeResult } = useAppData();

  const you = {
    correct: activeResult.correctCount,
    incorrect: activeResult.incorrectCount,
    skipped: activeResult.skippedCount,
    score: activeResult.score,
  };

  const othersAvg = {
    correct: Math.max(1, Math.round(activeResult.totalQuestions * 0.52)),
    incorrect: Math.max(1, Math.round(activeResult.totalQuestions * 0.3)),
    skipped: Math.max(0, activeResult.totalQuestions - Math.round(activeResult.totalQuestions * 0.82)),
    score: Number((activeResult.maxScore * 0.44).toFixed(2)),
  };

  const topper = {
    correct: activeResult.totalQuestions,
    incorrect: 0,
    skipped: 0,
    score: activeResult.maxScore,
  };

  const groupKey = activeResult.isMixedSubject ? 'subject' : 'subTopic';
  const topics = Array.from(new Set(activeResult.questions.map((q) => q[groupKey])));

  const topicComparisons = topics.map((topic, idx) => {
    const qs = activeResult.questions.filter((q) => q[groupKey] === topic);
    const attempted = qs.filter((q) => activeResult.attempts[q.id]?.selectedOption);
    const correct = attempted.filter(
      (q) => activeResult.attempts[q.id]?.selectedOption === q.correctOption
    );
    const yourAcc = attempted.length ? Math.round((correct.length / attempted.length) * 100) : 0;
    const otherAcc = Math.min(85, 48 + idx * 9);
    const topperAcc = Math.min(100, 88 + idx * 4);
    return { topic, yourAcc, otherAcc, topperAcc };
  });

  return (
    <div>
      <PageHeader
        title="Competitor Analysis Report"
        subtitle="Compare Your performance against Others Average (excluding you & topper) and Rank #1 Topper"
        breadcrumbs={[{ label: 'Reports' }, { label: 'Competitor Analysis' }]}
      />

      <div className="card student-animate student-delay-1" style={{ marginBottom: 22 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
          Overall Performance Comparison
        </h3>
        <div className="table-wrap">
          <table className="data-table" style={{ tableLayout: 'fixed', width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: '40%', textAlign: 'left' }}>Metric</th>
                <th style={{ width: '20%', textAlign: 'center' }}>You</th>
                <th style={{ width: '20%', textAlign: 'center' }}>Others Average</th>
                <th style={{ width: '20%', textAlign: 'center' }}>Topper (Rank #1)</th>
              </tr>
            </thead>
            <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
              <tr>
                <td><strong>Correct Answers</strong></td>
                <td style={{ textAlign: 'center' }}><Badge variant="success">{you.correct}</Badge></td>
                <td style={{ textAlign: 'center' }}><Badge variant="neutral">{othersAvg.correct}</Badge></td>
                <td style={{ textAlign: 'center' }}><Badge variant="primary">{topper.correct}</Badge></td>
              </tr>
              <tr>
                <td><strong>Incorrect Answers</strong></td>
                <td style={{ textAlign: 'center' }}><Badge variant="danger">{you.incorrect}</Badge></td>
                <td style={{ textAlign: 'center' }}><Badge variant="neutral">{othersAvg.incorrect}</Badge></td>
                <td style={{ textAlign: 'center' }}><Badge variant="neutral">{topper.incorrect}</Badge></td>
              </tr>
              <tr>
                <td><strong>Skipped Questions</strong></td>
                <td style={{ textAlign: 'center' }}><Badge variant="neutral">{you.skipped}</Badge></td>
                <td style={{ textAlign: 'center' }}><Badge variant="neutral">{othersAvg.skipped}</Badge></td>
                <td style={{ textAlign: 'center' }}><Badge variant="neutral">{topper.skipped}</Badge></td>
              </tr>
              <tr>
                <td><strong>Total Score</strong></td>
                <td style={{ textAlign: 'center' }}>
                  <strong>{you.score} / {activeResult.maxScore}</strong>
                </td>
                <td style={{ textAlign: 'center' }}>
                  {othersAvg.score} / {activeResult.maxScore}
                </td>
                <td style={{ textAlign: 'center' }}>
                  <strong style={{ color: 'var(--success)' }}>
                    {topper.score} / {activeResult.maxScore}
                  </strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card student-animate student-delay-2">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
          {activeResult.isMixedSubject ? 'Subject-wise' : 'Sub-Topic-wise'} Accuracy Comparison
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {topicComparisons.map((row) => (
            <div key={row.topic}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{row.topic}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  { label: 'You', val: row.yourAcc, color: '#4f46e5' },
                  { label: 'Others Avg', val: row.otherAcc, color: '#64748b' },
                  { label: 'Topper', val: row.topperAcc, color: '#10b981' },
                ].map((bar) => (
                  <div key={bar.label} style={{ display: 'grid', gridTemplateColumns: '90px 1fr 48px', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{bar.label}</span>
                    <div style={{ height: 9, borderRadius: 999, background: 'var(--bg-hover)', overflow: 'hidden' }}>
                      <div className="animated-bar" style={{ width: `${bar.val}%`, height: '100%', background: bar.color }} />
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 700, textAlign: 'right' }}>{bar.val}%</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
