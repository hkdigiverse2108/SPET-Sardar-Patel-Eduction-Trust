import { useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, Clock, Target, TrendingUp } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/common/components/StatCard';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { useAppData } from '@/context/AppDataContext';
import { CONFIDENCE_TAGS } from '@/common/constants/app.constants';
import { formatDuration } from '@/common/utils/common.utils';
import '../student.css';

export function OverviewReportPage() {
  const { activeResult } = useAppData();
  const navigate = useNavigate();

  const tagStats = CONFIDENCE_TAGS.map((tag) => {
    const matching = activeResult.questions.filter(
      (q) => activeResult.attempts[q.id]?.confidenceTag === tag.id
    );
    const correct = matching.filter(
      (q) => activeResult.attempts[q.id]?.selectedOption === q.correctOption
    ).length;
    return {
      ...tag,
      total: matching.length,
      correct,
      accuracy: matching.length ? Math.round((correct / matching.length) * 100) : 0,
    };
  });

  return (
    <div>
      <PageHeader
        title="Overview Report"
        subtitle={activeResult.contestTitle}
        breadcrumbs={[{ label: 'Reports' }, { label: 'Overview Report' }]}
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button variant="secondary" size="sm" onClick={() => navigate('/student/reports/summary')}>
              Summary Report
            </Button>
            <Button size="sm" onClick={() => navigate('/student/reports/solutions')}>
              View Solutions
            </Button>
          </div>
        }
      />

      <div className="grid-stats student-animate student-delay-1" style={{ marginBottom: 22 }}>
        <StatCard
          title="Total Score"
          value={`${activeResult.score} / ${activeResult.maxScore}`}
          subtitle="With negative marking"
          icon={<Target size={20} />}
          accentColor="#ea580c"
        />
        <StatCard
          title="All-Gujarat Rank"
          value={`#${activeResult.rank}`}
          subtitle={`Out of ${activeResult.totalParticipants} aspirants`}
          icon={<Award size={20} />}
          accentColor="#ea580c"
        />
        <StatCard
          title="Accuracy"
          value={`${activeResult.accuracyPercent}%`}
          subtitle={`${activeResult.correctCount} Correct • ${activeResult.incorrectCount} Wrong • ${activeResult.skippedCount} Skipped`}
          icon={<CheckCircle2 size={20} />}
          accentColor="#ea580c"
        />
        <StatCard
          title="Time Taken"
          value={formatDuration(activeResult.totalTimeSeconds)}
          subtitle="Total exam duration"
          icon={<Clock size={20} />}
          accentColor="#ea580c"
        />
      </div>

      <div className="grid-2 student-animate student-delay-2">
        <div className="card card-hover">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
            Question Attempt Breakdown
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Correct Answers', count: activeResult.correctCount, color: '#10b981' },
              { label: 'Incorrect Answers', count: activeResult.incorrectCount, color: '#ef4444' },
              { label: 'Skipped / Unattempted', count: activeResult.skippedCount, color: '#64748b' },
            ].map((row) => {
              const pct = Math.round((row.count / activeResult.totalQuestions) * 100);
              return (
                <div key={row.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, marginBottom: 5 }}>
                    <span>{row.label}</span>
                    <span>{row.count} / {activeResult.totalQuestions} ({pct}%)</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 999, background: 'var(--bg-hover)', overflow: 'hidden' }}>
                    <div className="animated-bar" style={{ width: `${pct}%`, height: '100%', background: row.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Confidence Tag Accuracy</h3>
            <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {tagStats.map((t) => (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 13, color: t.color }}>{t.label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {t.correct}/{t.total} correct
                  </span>
                  <Badge variant={t.total === 0 ? 'neutral' : t.accuracy >= 60 ? 'success' : 'warning'}>
                    {t.total === 0 ? 'Unused' : `${t.accuracy}%`}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
