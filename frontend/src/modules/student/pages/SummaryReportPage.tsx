import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/common/components/Badge';
import { useAppData } from '@/context/AppDataContext';
import { ACCURACY_BANDS } from '@/common/constants/app.constants';
import '../student.css';

export function SummaryReportPage() {
  const { activeResult } = useAppData();

  const groupKey = activeResult.isMixedSubject ? 'subject' : 'subTopic';

  const groupedStats = activeResult.questions.reduce<
    Record<string, { label: string; total: number; attempted: number; correct: number }>
  >((acc, q) => {
    const key = q[groupKey];
    if (!acc[key]) acc[key] = { label: key, total: 0, attempted: 0, correct: 0 };
    acc[key].total += 1;
    const att = activeResult.attempts[q.id];
    if (att?.selectedOption) {
      acc[key].attempted += 1;
      if (att.selectedOption === q.correctOption) acc[key].correct += 1;
    }
    return acc;
  }, {});

  const items = Object.values(groupedStats).map((item) => {
    const accuracy = item.attempted > 0 ? Math.round((item.correct / item.attempted) * 100) : 0;
    const band =
      ACCURACY_BANDS.find((b) => accuracy >= b.min && accuracy <= b.max) ?? ACCURACY_BANDS[0];
    return { ...item, accuracy, band };
  });

  return (
    <div>
      <PageHeader
        title="Summary Report — Accuracy Spectrum"
        subtitle={
          activeResult.isMixedSubject
            ? 'Mixed-Subject Exam: Showing Major Subject-wise Accuracy Spectrum'
            : 'Single-Subject Exam: Showing Sub-Topic-wise Accuracy Spectrum'
        }
        breadcrumbs={[{ label: 'Reports' }, { label: 'Summary Report' }]}
      />

      <div className="grid-stats student-animate student-delay-1" style={{ marginBottom: 22 }}>
        {ACCURACY_BANDS.map((band) => {
          const matching = items.filter((i) => i.accuracy >= band.min && i.accuracy <= band.max);
          return (
            <div key={band.label} className="card card-hover" style={{ borderTop: `4px solid ${band.color}` }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: band.color }}>{band.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, margin: '6px 0' }}>{matching.length}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {matching.length ? matching.map((m) => m.label).join(', ') : 'None in this band'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card student-animate student-delay-2">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
          Detailed {activeResult.isMixedSubject ? 'Subject' : 'Sub-Topic'} Breakdown
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {items.map((item) => (
            <div key={item.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{item.label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {item.correct}/{item.attempted} attempted correct ({item.total} total Qs)
                  </span>
                  <Badge variant={item.band.badge}>{item.accuracy}%</Badge>
                </div>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: 'var(--bg-hover)', overflow: 'hidden' }}>
                <div
                  className="animated-bar"
                  style={{ width: `${item.accuracy}%`, height: '100%', background: item.band.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
