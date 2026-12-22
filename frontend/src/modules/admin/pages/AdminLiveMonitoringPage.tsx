import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  BookCheck,
  RefreshCw,
  Trophy,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/common/components/StatCard';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { SearchInput } from '@/common/components/SearchInput';
import { useAppData } from '@/context/AppDataContext';
import apiClient from '@/common/api/apiClient';

interface LiveOverviewData {
  totalStudents?: number;
  activeStudents?: number;
  totalContests?: number;
  totalTestsParticipated?: number;
  totalLecturesCompleted?: number;
}

export function AdminLiveMonitoringPage() {
  const navigate = useNavigate();
  const { students, contests, courses } = useAppData();

  const [search, setSearch] = useState('');
  const [liveOverview, setLiveOverview] = useState<LiveOverviewData | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const fetchLiveStats = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await apiClient.get('/admin/dashboard/overview');
      if (res.data?.data) {
        setLiveOverview(res.data.data);
      }
    } catch {
      // Fallback to context state if offline
    } finally {
      setLastUpdated(new Date());
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveStats();
    const timer = setInterval(fetchLiveStats, 15000);
    return () => clearInterval(timer);
  }, [fetchLiveStats]);

  const activeStudentsCount = useMemo(
    () =>
      liveOverview?.activeStudents ??
      students.filter((s) => s.status === 'active').length,
    [liveOverview, students]
  );

  const totalTestsParticipated = useMemo(
    () =>
      liveOverview?.totalTestsParticipated ??
      students.reduce((sum, s) => sum + (s.testsParticipated ?? 0), 0),
    [liveOverview, students]
  );

  const totalLecturesCompleted = useMemo(
    () =>
      liveOverview?.totalLecturesCompleted ??
      students.reduce((sum, s) => sum + (s.lecturesCompleted ?? 0), 0),
    [liveOverview, students]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...students]
      .sort((a, b) => (b.testsParticipated + b.lecturesCompleted) - (a.testsParticipated + a.lecturesCompleted))
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.otrNumber.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q)
        );
      });
  }, [search, students]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <PageHeader
        title="Live Monitoring & Engagement"
        subtitle={`Real-time student participation, test attempts, and lecture completions · Updated ${lastUpdated.toLocaleTimeString('en-IN')}`}
        breadcrumbs={[{ label: 'Admin' }, { label: 'Live Monitoring' }]}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Badge variant="success">
              <Activity size={12} /> LIVE (15s)
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw size={14} />}
              onClick={fetchLiveStats}
              disabled={refreshing}
            >
              {refreshing ? 'Refreshing...' : 'Refresh Now'}
            </Button>
          </div>
        }
      />

      {/* Top KPI Row */}
      <div className="grid-stats">
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/admin/users')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/admin/users')}
          style={{ cursor: 'pointer' }}
        >
          <StatCard
            title="Registered Active Students"
            value={activeStudentsCount}
            subtitle={`${students.length} total registered`}
            icon={<Users size={20} />}
            accentColor="#2563eb"
          />
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/admin/contests')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/admin/contests')}
          style={{ cursor: 'pointer' }}
        >
          <StatCard
            title="Total Test Participations"
            value={totalTestsParticipated}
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
        >
          <StatCard
            title="Lectures Completed"
            value={totalLecturesCompleted}
            subtitle={`Across ${courses.length} active courses`}
            icon={<BookCheck size={20} />}
            accentColor="#16a34a"
          />
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/admin/contests')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/admin/contests')}
          style={{ cursor: 'pointer' }}
        >
          <StatCard
            title="Active Contests"
            value={liveOverview?.totalContests ?? contests.length}
            subtitle="Click to manage contests"
            icon={<Activity size={20} />}
            accentColor="#7c3aed"
          />
        </div>
      </div>

      {/* Student Involvement Table */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
              Student Involvement Breakdown
            </h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: '2px 0 0' }}>
              Individual student test participations and lecture completions
            </p>
          </div>
          <div style={{ width: 280 }}>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search student name, OTR, city..."
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: 380 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead
              style={{
                position: 'sticky',
                top: 0,
                background: 'var(--bg-surface)',
                zIndex: 1,
              }}
            >
              <tr
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  textAlign: 'left',
                  color: 'var(--text-muted)',
                  fontSize: 12,
                }}
              >
                <th style={{ padding: '10px 12px' }}>Student Name</th>
                <th style={{ padding: '10px 12px' }}>OTR Number</th>
                <th style={{ padding: '10px 12px' }}>City</th>
                <th style={{ padding: '10px 12px' }}>Tracks</th>
                <th style={{ padding: '10px 12px' }}>Tests Participated</th>
                <th style={{ padding: '10px 12px' }}>Lectures Completed</th>
                <th style={{ padding: '10px 12px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
                    No matching students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((stu) => (
                  <tr
                    key={stu.id}
                    style={{ borderBottom: '1px solid var(--border-color)' }}
                  >
                    <td style={{ padding: '11px 12px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{stu.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{stu.email}</div>
                    </td>
                    <td style={{ padding: '11px 12px', fontFamily: 'monospace', fontSize: 12.5 }}>
                      {stu.otrNumber}
                    </td>
                    <td style={{ padding: '11px 12px' }}>{stu.city || '—'}</td>
                    <td style={{ padding: '11px 12px' }}>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {(stu.categories || []).map((cat) => (
                          <Badge key={cat} variant="info">
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '11px 12px', fontWeight: 700, color: '#ea580c' }}>
                      {stu.testsParticipated}
                    </td>
                    <td style={{ padding: '11px 12px', fontWeight: 700, color: '#16a34a' }}>
                      {stu.lecturesCompleted}
                    </td>
                    <td style={{ padding: '11px 12px' }}>
                      <Badge variant={stu.status === 'active' ? 'success' : 'neutral'}>
                        {stu.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split: Contest Participation + Course Engagement */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 16,
        }}
      >
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>Contest Participation</h3>
            <Button variant="secondary" size="sm" onClick={() => navigate('/admin/contests')}>
              Manage
            </Button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340, overflowY: 'auto', paddingRight: 4 }}>
          {contests.map((c) => (
            <div
              key={c.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{c.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {c.categoryCode} · {c.type.replace(/_/g, ' ').toUpperCase()} · {c.questionCount} Qs
                </div>
              </div>
              <Badge variant="primary">
                {c.currentParticipants} / {c.maxParticipants}
              </Badge>
            </div>
          ))}
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>Course &amp; Lecture Activity</h3>
            <Button variant="secondary" size="sm" onClick={() => navigate('/admin/courses')}>
              Manage
            </Button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340, overflowY: 'auto', paddingRight: 4 }}>
          {courses.map((crs) => (
            <div
              key={crs.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{crs.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {crs.categoryCode} · {crs.instructor}
                </div>
              </div>
              <Badge variant="success">{crs.lectures.length} Lectures</Badge>
            </div>
          ))}
          </div>
        </div>
      </div>
    </div>
  );
}
