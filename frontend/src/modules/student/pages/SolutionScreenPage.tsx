import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Languages, MapPin, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { Select } from '@/common/components/Select';
import { SearchInput } from '@/common/components/SearchInput';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import { MISTAKE_REASONS } from '@/common/constants/app.constants';
import type { MistakeReasonId } from '@/common/types/domain.types';
import '../student.css';

export function SolutionScreenPage() {
  const { activeResult, updateMistakeReason } = useAppData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [lang, setLang] = useState<'en' | 'secondary'>('en');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  return (
    <div>
      <PageHeader
        title="Solution Screen & Mistake Tagging"
        subtitle="Review detailed solutions and tag wrong answers to build your Mistake Map Report"
        breadcrumbs={[{ label: 'Reports' }, { label: 'Solution Screen' }]}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Languages size={14} />}
              onClick={() => setLang((l) => (l === 'en' ? 'secondary' : 'en'))}
            >
              {lang === 'en' ? 'Regional Language' : 'English'}
            </Button>
            <Button
              size="sm"
              leftIcon={<MapPin size={14} />}
              onClick={() => navigate('/student/reports/mistake-map')}
            >
              View Mistake Map Report
            </Button>
          </div>
        }
      />

      <div
        className="card student-animate"
        style={{
          marginBottom: 18,
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search questions by keyword or subject..."
        />
        <div style={{ minWidth: 165 }}>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { label: 'All Questions', value: 'ALL' },
              { label: 'Correct Only', value: 'CORRECT' },
              { label: 'Incorrect Only', value: 'INCORRECT' },
              { label: 'Skipped Only', value: 'SKIPPED' },
            ]}
          />
        </div>
      </div>

      <div className="student-animate student-delay-1" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {activeResult.questions
          .filter((q) => {
            const att = activeResult.attempts[q.id];
            const isSkipped = !att?.selectedOption;
            const isCorrect = att?.selectedOption === q.correctOption;
            const isWrong = !isSkipped && !isCorrect;
            const matchStatus =
              statusFilter === 'ALL' ||
              (statusFilter === 'CORRECT' && isCorrect) ||
              (statusFilter === 'INCORRECT' && isWrong) ||
              (statusFilter === 'SKIPPED' && isSkipped);
            const s = search.trim().toLowerCase();
            const matchSearch =
              !s ||
              q.titleEn.toLowerCase().includes(s) ||
              q.subject.toLowerCase().includes(s) ||
              q.subTopic.toLowerCase().includes(s);
            return matchStatus && matchSearch;
          })
          .map((q, idx) => {
          const att = activeResult.attempts[q.id];
          const isSkipped = !att?.selectedOption;
          const isCorrect = att?.selectedOption === q.correctOption;
          const isWrong = !isSkipped && !isCorrect;

          const titleText =
            lang === 'secondary'
              ? q.categoryCode === 'GPSC'
                ? q.titleGu || q.titleEn
                : q.titleHi || q.titleEn
              : q.titleEn;

          const solText =
            lang === 'secondary'
              ? q.categoryCode === 'GPSC'
                ? q.solutionGu || q.solutionEn
                : q.solutionHi || q.solutionEn
              : q.solutionEn;

          return (
            <div key={q.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Badge variant="primary">Q{idx + 1}</Badge>
                  <Badge variant="neutral">{q.subject} • {q.subTopic}</Badge>
                  {isCorrect && (
                    <Badge variant="success">
                      <CheckCircle2 size={12} /> Correct
                    </Badge>
                  )}
                  {isWrong && (
                    <Badge variant="danger">
                      <XCircle size={12} /> Wrong (You chose {att.selectedOption})
                    </Badge>
                  )}
                  {isSkipped && <Badge variant="warning">Skipped</Badge>}
                </div>

                {isWrong && (
                  <div style={{ minWidth: 230 }}>
                    <Select
                      value={att.mistakeReason ?? ''}
                      onChange={(e) => {
                        updateMistakeReason(activeResult.id, q.id, e.target.value as MistakeReasonId);
                        showToast('Mistake reason tagged in Mistake Map!', 'success');
                      }}
                      placeholder="Tag Mistake Reason..."
                      options={MISTAKE_REASONS.map((m) => ({ label: m.label, value: m.id }))}
                    />
                  </div>
                )}
              </div>

              <div style={{ fontWeight: 700, fontSize: 15 }}>{titleText}</div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                {q.options.map((opt) => {
                  const isAns = opt.key === q.correctOption;
                  const isUserWrong = isWrong && opt.key === att.selectedOption;
                  return (
                    <div
                      key={opt.key}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 8,
                        border: `1px solid ${
                          isAns ? 'var(--success)' : isUserWrong ? 'var(--danger)' : 'var(--border-color)'
                        }`,
                        background: isAns
                          ? 'var(--success-soft)'
                          : isUserWrong
                          ? 'var(--danger-soft)'
                          : 'var(--bg-surface-alt)',
                        fontSize: 13,
                        fontWeight: isAns ? 700 : 400,
                      }}
                    >
                      <strong>{opt.key}.</strong> {opt.textEn}
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'var(--bg-surface-alt)',
                  borderLeft: '4px solid var(--primary)',
                  fontSize: 13.5,
                  color: 'var(--text-secondary)',
                }}
              >
                <strong style={{ color: 'var(--text-primary)' }}>Explanation: </strong>
                {solText}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
