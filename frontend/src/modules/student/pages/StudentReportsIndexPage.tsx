import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Trophy } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { SearchInput } from '@/common/components/SearchInput';
import { Select } from '@/common/components/Select';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { useAppData } from '@/context/AppDataContext';

export function StudentReportsIndexPage() {
  const navigate = useNavigate();
  const { examResults, setActiveResultId } = useAppData();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'UPSC' | 'GPSC'>('ALL');

  const filteredResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    return examResults.filter((res) => {
      const matchCat = categoryFilter === 'ALL' || res.categoryCode === categoryFilter;
      const matchSearch = !q || res.contestTitle.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [categoryFilter, examResults, search]);

  const handleOpenReport = (resultId: string) => {
    setActiveResultId(resultId);
    navigate('/student/reports/overview');
  };

  const formatSubmittedAt = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div style={{ width: '100%', paddingBottom: 32 }}>
      <PageHeader
        title="Past Contest Reports"
        subtitle="Search and filter all your submitted contests to inspect detailed performance analytics"
        breadcrumbs={[{ label: 'Student' }, { label: 'Reports' }]}
      />

      <div
        className="card"
        style={{
          marginBottom: 18,
          display: 'grid',
          gridTemplateColumns: 'minmax(220px, 1.6fr) 200px',
          gap: 12,
          alignItems: 'center',
        }}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search past contest by title..."
        />
        <Select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | 'UPSC' | 'GPSC')}
          options={[
            { label: 'All Categories', value: 'ALL' },
            { label: 'UPSC', value: 'UPSC' },
            { label: 'GPSC', value: 'GPSC' },
          ]}
        />
      </div>

      {filteredResults.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
          No past contest reports found matching your filter.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredResults.map((res) => (
            <div
              key={res.id}
              className="card"
              style={{
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 240 }}>
                <span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'var(--primary-soft)',
                    color: 'var(--primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <BarChart3 size={18} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {res.contestTitle}
                    </span>
                    <Badge variant="primary">{res.categoryCode}</Badge>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    Submitted: {formatSubmittedAt(res.submittedAt)} · {res.totalQuestions} Questions
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Score</div>
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                    {res.score} / {res.maxScore}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Accuracy</div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#16a34a' }}>
                    {res.accuracyPercent}%
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rank</div>
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                    <Trophy size={12} style={{ marginRight: 3, verticalAlign: 'middle' }} />#
                    {res.rank}
                  </div>
                </div>

                <Button
                  size="sm"
                  rightIcon={<ArrowRight size={14} />}
                  onClick={() => handleOpenReport(res.id)}
                >
                  View Report
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
