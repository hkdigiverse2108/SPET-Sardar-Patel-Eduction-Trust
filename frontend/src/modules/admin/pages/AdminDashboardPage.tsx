import { useMemo, useState } from 'react';
import { Users, Trophy, BookCheck, GraduationCap, Building2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/common/components/StatCard';
import { Select } from '@/common/components/Select';
import { Badge } from '@/common/components/Badge';
import { useAppData } from '@/context/AppDataContext';
import { formatCurrencyINR } from '@/common/utils/common.utils';

export function AdminDashboardPage() {
  const { students, contests, courses, billingHistory } = useAppData();
  const [orgFilter, setOrgFilter] = useState('ALL');

  const organizations = useMemo(() => {
    const set = new Set(students.map((s) => s.organization));
    return ['ALL', ...Array.from(set)];
  }, [students]);

  const filteredStudents = useMemo(() => {
    if (orgFilter === 'ALL') return students;
    return students.filter((s) => s.organization === orgFilter);
  }, [students, orgFilter]);

  const upscCount = filteredStudents.filter((s) => s.categories.includes('UPSC')).length;
  const gpscCount = filteredStudents.filter((s) => s.categories.includes('GPSC')).length;
  const bothCount = filteredStudents.filter(
    (s) => s.categories.includes('UPSC') && s.categories.includes('GPSC')
  ).length;
  const totalTests = filteredStudents.reduce((acc, s) => acc + s.testsParticipated, 0);
  const totalLectures = filteredStudents.reduce((acc, s) => acc + s.lecturesCompleted, 0);
  const latestBill = billingHistory[billingHistory.length - 1];

  return (
    <div>
      <PageHeader
        title="Admin Overview Dashboard"
        subtitle="Real-time analytics for Sardar Patel Education Trust (SPET)"
        breadcrumbs={[{ label: 'Admin' }, { label: 'Dashboard' }]}
        actions={
          <div style={{ minWidth: 240 }}>
            <Select
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              options={organizations.map((org) => ({
                label: org === 'ALL' ? 'All Organizations' : org,
                value: org,
              }))}
            />
          </div>
        }
      />

      <div className="grid-stats" style={{ marginBottom: 22 }}>
        <StatCard
          title="Registered Active Students"
          value={filteredStudents.length}
          subtitle={`Billing Base: ${latestBill?.totalActiveStudents ?? 0} total`}
          icon={<Users size={20} />}
          accentColor="#4f46e5"
          trend="+18.5% this month"
        />
        <StatCard
          title="Total Test Participations"
          value={totalTests}
          subtitle={`${contests.length} active contests`}
          icon={<Trophy size={20} />}
          accentColor="#0ea5e9"
        />
        <StatCard
          title="Lectures Completed"
          value={totalLectures}
          subtitle={`Across ${courses.length} active courses`}
          icon={<BookCheck size={20} />}
          accentColor="#10b981"
        />
        <StatCard
          title="Current Month Billing"
          value={formatCurrencyINR(latestBill?.totalAmount ?? 0)}
          subtitle={`@ ₹25/student (${latestBill?.totalActiveStudents ?? 0} active)`}
          icon={<GraduationCap size={20} />}
          accentColor="#f59e0b"
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
            Exam Category Distribution
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'UPSC Civil Services', count: upscCount, color: '#4f46e5' },
              { label: 'GPSC Class 1-2 & DySO', count: gpscCount, color: '#0ea5e9' },
              { label: 'Both (UPSC + GPSC)', count: bothCount, color: '#10b981' },
            ].map((item) => {
              const pct = filteredStudents.length
                ? Math.round((item.count / filteredStudents.length) * 100)
                : 0;
              return (
                <div key={item.label}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 13,
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    <span>{item.label}</span>
                    <span>
                      {item.count} students ({pct}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: 10,
                      borderRadius: 999,
                      background: 'var(--bg-hover)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      className="animated-bar"
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: item.color,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
            Organization-wise Breakdown
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {organizations
              .filter((o) => o !== 'ALL')
              .map((org) => {
                const orgStudents = students.filter((s) => s.organization === org);
                const orgTests = orgStudents.reduce((a, b) => a + b.testsParticipated, 0);
                return (
                  <div
                    key={org}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--bg-surface-alt)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Building2 size={17} style={{ color: 'var(--primary)' }} />
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{org}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {orgTests} tests attempted
                        </div>
                      </div>
                    </div>
                    <Badge variant="primary">{orgStudents.length} Students</Badge>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
