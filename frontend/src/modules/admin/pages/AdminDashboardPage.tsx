import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookCheck,
  Calendar,
  GraduationCap,
  Layers,
  Trophy,
  Users,
} from 'lucide-react';
import { StatCard } from '@/common/components/StatCard';
import { useAppData } from '@/context/AppDataContext';
import { formatCurrencyINR } from '@/common/utils/common.utils';
import './AdminDashboard.css';

export function AdminDashboardPage() {
  const { students, contests, courses, billingHistory } = useAppData();
  const navigate = useNavigate();
  const orgFilter = 'ALL';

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

  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }).format(new Date()),
    []
  );

  const totalActiveStudents = latestBill?.totalActiveStudents ?? filteredStudents.length;

  const categoryRings = useMemo(() => {
    const total = Math.max(totalActiveStudents, 1);
    const fmt = (n: number) => `${n} ${n === 1 ? 'student' : 'students'}`;
    return [
      { label: 'UPSC', sub: fmt(upscCount), pct: Math.round((upscCount / total) * 100), color: '#10b981' },
      { label: 'GPSC', sub: fmt(gpscCount), pct: Math.round((gpscCount / total) * 100), color: '#111315' },
      { label: 'Both', sub: fmt(bothCount), pct: Math.round((bothCount / total) * 100), color: '#ea580c' },
    ];
  }, [totalActiveStudents, upscCount, gpscCount, bothCount]);

  return (
    <div className="admin-bento">
      {/* Row 1: Warm Sunset Hero Banner + Dark Live Contests Card */}
      <div className="bento-row-top">
        <div className="bento-hero bento-animate bento-delay-1">
          <div className="bento-hero-content">
            <div className="bento-hero-eyebrow">Sardar Patel Education Trust</div>
            <h1 className="bento-hero-title">Make Today Count</h1>
            <p className="bento-hero-desc">
              {totalActiveStudents} active students, {contests.length} contests, and{' '}
              {courses.length} active courses — all in one place.
            </p>
            <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="bento-hero-cta"
                style={{ marginTop: 0 }}
                onClick={() => navigate('/admin/contests')}
              >
                <span>Explore Contests</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="bento-hero-visuals">
            <div className="bento-hero-icon-tile">
              <GraduationCap size={28} />
            </div>
            <div className="bento-hero-glass">
              <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35 }}>
                “A brighter future, structured clarity.”
              </div>
              <div
                style={{
                  marginTop: 12,
                  width: 28,
                  height: 3,
                  borderRadius: 999,
                  background: '#ffffff',
                }}
              />
            </div>
          </div>
        </div>

        <div className="bento-schedule bento-animate bento-delay-2">
          <div className="bento-schedule-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={15} style={{ color: '#fb923c' }} />
              <span className="bento-schedule-date">Live Contest · {todayLabel}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="bento-schedule-pill">{contests.length} Contests</span>
              <button
                type="button"
                onClick={() => navigate('/admin/contests')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#fb923c',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Manage →
              </button>
            </div>
          </div>

          <div className="bento-schedule-list">
            {contests.length === 0 ? (
              <div style={{ color: '#94a3b8', fontSize: 13, padding: '14px 4px' }}>
                No contests scheduled yet. Click Manage → to create one.
              </div>
            ) : (
              contests.slice(0, 1).map((contest) => {
                const formatShortDate = (d?: string) => {
                  if (!d) return 'TBD';
                  const parsed = new Date(`${d}T00:00:00`);
                  if (Number.isNaN(parsed.getTime())) return d;
                  return parsed.toLocaleDateString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                  });
                };

                const dateRange =
                  contest.startDate && contest.endDate && contest.startDate !== contest.endDate
                    ? `${formatShortDate(contest.startDate)} – ${formatShortDate(contest.endDate)}`
                    : formatShortDate(contest.startDate);

                const todayIso = new Date().toISOString().slice(0, 10);
                const scheduleLabel =
                  contest.status === 'completed'
                    ? 'Completed'
                    : contest.startDate && contest.startDate > todayIso
                      ? 'Upcoming'
                      : 'Live Now';

                const typeLabel = contest.type.replace(/_/g, ' ').toUpperCase();

                return (
                  <button
                    key={contest.id}
                    type="button"
                    className="bento-schedule-item bento-schedule-item--white"
                    onClick={() => navigate('/admin/contests')}
                    style={{ alignItems: 'center', gap: 12 }}
                  >
                    <div
                      style={{
                        minWidth: 108,
                        padding: '5px 10px',
                        borderRadius: 8,
                        background: 'rgba(15, 23, 42, 0.06)',
                        textAlign: 'left',
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ fontSize: 11.5, fontWeight: 800 }}>{dateRange}</div>
                      <div style={{ fontSize: 10.5, opacity: 0.75 }}>{scheduleLabel}</div>
                    </div>

                    <div style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {contest.title}
                      </div>
                      <div style={{ fontSize: 11, opacity: 0.75, marginTop: 2 }}>
                        {contest.categoryCode} · {typeLabel} · {contest.questionCount} Qs ·{' '}
                        {contest.durationMinutes}m
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        flexShrink: 0,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: 'rgba(15, 23, 42, 0.06)',
                      }}
                    >
                      {contest.currentParticipants} / {contest.maxParticipants} joined
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Clean 4 Stat Cards (Clickable to open detailed pages) */}
      <div className="grid-stats bento-animate bento-delay-3">
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/admin/users')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/admin/users')}
          style={{ cursor: 'pointer' }}
          title="View Registered Active Students"
        >
          <StatCard
            title="Active Students"
            value={totalActiveStudents}
            subtitle={`Existing: ${latestBill?.previousStudents ?? 0} · Newly registered: +${latestBill?.newStudents ?? 0}`}
            icon={<Users size={20} />}
            accentColor="#ea580c"
          />
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/admin/contests')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/admin/contests')}
          style={{ cursor: 'pointer' }}
          title="View Contest Management"
        >
          <StatCard
            title="Total Test Participations"
            value={totalTests}
            subtitle={`${contests.length} active contests`}
            icon={<Trophy size={20} />}
            accentColor="#ea580c"
          />
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/admin/courses')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/admin/courses')}
          style={{ cursor: 'pointer' }}
          title="View Courses & Lectures"
        >
          <StatCard
            title="Lectures Completed"
            value={totalLectures}
            subtitle={`Across ${courses.length} active courses`}
            icon={<BookCheck size={20} />}
            accentColor="#ea580c"
          />
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/admin/finance')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/admin/finance')}
          style={{ cursor: 'pointer' }}
          title="View Finance & Billing Details"
        >
          <StatCard
            title="Current Month Billing"
            value={formatCurrencyINR(latestBill?.totalAmount ?? 0)}
            subtitle={`Sub: ${formatCurrencyINR(latestBill?.subtotal ?? 0)} + 18% GST: ${formatCurrencyINR(latestBill?.gstAmount ?? 0)}`}
            icon={<GraduationCap size={20} />}
            accentColor="#ea580c"
          />
        </div>
      </div>

      {/* Row 3: Category Performance Rings */}
      <div className="bento-row-bot">

        <div className="bento-card bento-animate bento-delay-5">
          <div className="bento-card-header">
            <div className="bento-card-title-group">
              <div className="bento-icon-badge">
                <Layers size={18} />
              </div>
              <div>
                <div className="bento-card-title">Category Performance</div>
                <div className="bento-card-subtitle">Students may belong to multiple tracks</div>
              </div>
            </div>
            <span className="bento-pill-tag">{totalActiveStudents} Total</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 10,
              paddingTop: 8,
            }}
          >
            {categoryRings.map((ring) => {
              const radius = 38;
              const circumference = 2 * Math.PI * radius;
              const offset = circumference - (ring.pct / 100) * circumference;
              return (
                <div
                  key={ring.label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ position: 'relative', width: 90, height: 90 }}>
                    <svg width="90" height="90" viewBox="0 0 90 90">
                      <circle
                        cx="45"
                        cy="45"
                        r={radius}
                        fill="none"
                        stroke="var(--bg-hover)"
                        strokeWidth="7"
                      />
                      <circle
                        className="bento-ring-progress"
                        cx="45"
                        cy="45"
                        r={radius}
                        fill="none"
                        stroke={ring.color}
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        transform="rotate(-90 45 45)"
                      />
                    </svg>
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)' }}>
                        {ring.pct}%
                      </span>
                      <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                        {ring.label}
                      </span>
                    </div>
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {ring.sub}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
