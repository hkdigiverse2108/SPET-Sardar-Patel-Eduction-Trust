import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { SearchInput } from '@/common/components/SearchInput';
import { Select } from '@/common/components/Select';
import { useAppData } from '@/context/AppDataContext';
import { MISTAKE_REASONS } from '@/common/constants/app.constants';
import '../student.css';

export function MistakeMapReportPage() {
  const { activeResult } = useAppData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState('ALL');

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

      <div className="grid-stats student-animate student-delay-1" style={{ marginBottom: 22 }}>
        {reasonCounts.map((item) => (
          <div key={item.id} className="card card-hover" style={{ borderTop: `4px solid ${item.color}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: item.color }}>{item.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, margin: '6px 0' }}>
              {item.count} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>({item.pct}%)</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.description}</div>
          </div>
        ))}
      </div>

      <div className="card student-animate student-delay-2">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 16,
          }}
        >
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>
            Wrong Questions & Root Cause ({wrongQuestions.length} total wrong)
          </h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search wrong questions..."
            />
            <div style={{ minWidth: 185 }}>
              <Select
                value={reasonFilter}
                onChange={(e) => setReasonFilter(e.target.value)}
                options={[
                  { label: 'All Mistake Reasons', value: 'ALL' },
                  { label: 'Untagged Only', value: 'UNTAGGED' },
                  ...MISTAKE_REASONS.map((r) => ({ label: r.label, value: r.id })),
                ]}
              />
            </div>
          </div>
        </div>
        {wrongQuestions.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
            No wrong answers in this exam! Great accuracy.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {wrongQuestions
              .filter((q) => {
                const reasonId = activeResult.attempts[q.id]?.mistakeReason;
                const matchReason =
                  reasonFilter === 'ALL' ||
                  (reasonFilter === 'UNTAGGED' ? !reasonId : reasonId === reasonFilter);
                const s = search.trim().toLowerCase();
                const matchSearch =
                  !s ||
                  q.titleEn.toLowerCase().includes(s) ||
                  q.subject.toLowerCase().includes(s) ||
                  q.subTopic.toLowerCase().includes(s);
                return matchReason && matchSearch;
              })
              .map((q) => {
              const reasonId = activeResult.attempts[q.id]?.mistakeReason;
              const reasonObj = MISTAKE_REASONS.find((r) => r.id === reasonId);
              return (
                <div
                  key={q.id}
                  className="student-question-row"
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
