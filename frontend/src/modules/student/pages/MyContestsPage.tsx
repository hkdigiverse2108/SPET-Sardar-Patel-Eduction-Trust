import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, Play, Timer, Trophy } from 'lucide-react';
import { Button } from '@/common/components/Button';
import { useAppData } from '@/context/AppDataContext';
import { formatCurrencyINR } from '@/common/utils/common.utils';

export function MyContestsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { contests, examResults, setActiveResultId } = useAppData();

  const initialTab = searchParams.get('tab') === 'past' ? 'past' : 'upcoming';
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>(initialTab);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (diffMs: number) => {
    const totalSec = Math.max(0, Math.floor(diffMs / 1000));
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    const hms = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    return days > 0 ? `${days}d ${hms}` : hms;
  };

  const getContestCountdown = (startDate?: string, endDate?: string) => {
    const startMs = startDate ? new Date(`${startDate}T00:00:00`).getTime() : NaN;
    const endMs = endDate ? new Date(`${endDate}T23:59:59`).getTime() : NaN;
    if (!Number.isNaN(startMs) && nowMs < startMs) {
      return { label: `Starts in ${formatCountdown(startMs - nowMs)}`, isLive: false };
    }
    if (!Number.isNaN(endMs) && nowMs <= endMs) {
      return { label: `Ends in ${formatCountdown(endMs - nowMs)}`, isLive: true };
    }
    return { label: 'Live Now', isLive: true };
  };

  const upcomingContests = contests.filter((c) => c.isJoined || c.status === 'active');

  const handleTabChange = (tab: 'upcoming' | 'past') => {
    setActiveTab(tab);
    setSearchParams(tab === 'past' ? { tab: 'past' } : {});
  };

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
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
        <span
          style={{
            width: 4,
            height: 22,
            borderRadius: 4,
            background: '#1e3a8a',
            display: 'inline-block',
          }}
        />
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
          My Contest
        </h1>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 24,
          borderBottom: '1px solid var(--border-color)',
          marginBottom: 22,
        }}
      >
        <button
          type="button"
          onClick={() => handleTabChange('upcoming')}
          style={{
            padding: '10px 4px',
            border: 'none',
            borderBottom: activeTab === 'upcoming' ? '2.5px solid #1e3a8a' : '2.5px solid transparent',
            background: 'transparent',
            color: activeTab === 'upcoming' ? '#1e3a8a' : 'var(--text-muted)',
            fontSize: 12.5,
            fontWeight: 700,
            letterSpacing: '0.04em',
            cursor: 'pointer',
          }}
        >
          UPCOMING TEST
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('past')}
          style={{
            padding: '10px 4px',
            border: 'none',
            borderBottom: activeTab === 'past' ? '2.5px solid #1e3a8a' : '2.5px solid transparent',
            background: 'transparent',
            color: activeTab === 'past' ? '#1e3a8a' : 'var(--text-muted)',
            fontSize: 12.5,
            fontWeight: 700,
            letterSpacing: '0.04em',
            cursor: 'pointer',
          }}
        >
          PAST TEST ({examResults.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'upcoming' ? (
        upcomingContests.length === 0 ? (
          <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
            No upcoming tests joined yet. Visit Contest Hub to join a contest.
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {upcomingContests.map((contest) => (
              <div
                key={contest.id}
                className="card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: 4,
                    background: 'linear-gradient(90deg, #1d4ed8 0%, #f97316 100%)',
                  }}
                />
                <div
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
                        background: '#eff6ff',
                        color: '#1d4ed8',
                        fontWeight: 800,
                        fontSize: 15,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {contest.categoryCode.slice(0, 1)}
                    </span>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                          {contest.title}
                        </span>
                        <span
                          style={{
                            padding: '2px 9px',
                            borderRadius: 999,
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            fontSize: 10.5,
                            fontWeight: 700,
                          }}
                        >
                          UPCOMING
                        </span>
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                        {contest.subjects.join(', ')}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    {(() => {
                      const countdown = getContestCountdown(contest.startDate, contest.endDate);
                      return (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            padding: '7px 12px',
                            borderRadius: 10,
                            background: countdown.isLive ? '#ecfdf5' : '#fff7ed',
                            border: `1px solid ${countdown.isLive ? '#bbf7d0' : '#fed7aa'}`,
                            color: countdown.isLive ? '#15803d' : '#c2410c',
                            fontSize: 12,
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          <Timer size={13} />
                          {countdown.label}
                        </span>
                      );
                    })()}

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        padding: '8px 14px',
                        borderRadius: 10,
                        background: 'var(--bg-surface-alt)',
                        fontSize: 12.5,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Clock size={14} /> {contest.durationMinutes} mins
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={14} /> {contest.questionCount} Qs
                      </span>
                    </div>

                    {(() => {
                      const alreadyAttempted = examResults.some((r) => r.contestId === contest.id);
                      const endMs = contest.endDate
                        ? new Date(`${contest.endDate}T23:59:59`).getTime()
                        : NaN;
                      const isMissed =
                        contest.type !== 'on_the_spot' &&
                        !Number.isNaN(endMs) &&
                        nowMs > endMs + 10 * 60 * 1000;

                      if (alreadyAttempted) {
                        return (
                          <Button size="sm" variant="secondary" disabled>
                            Already Attempted
                          </Button>
                        );
                      }
                      if (isMissed) {
                        return (
                          <Button size="sm" variant="secondary" disabled>
                            Missed Contest
                          </Button>
                        );
                      }
                      return (
                        <Button
                          size="sm"
                          leftIcon={<Play size={14} />}
                          onClick={() => navigate(`/student/exam/${contest.id}/instructions`)}
                        >
                          Start Test
                        </Button>
                      );
                    })()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : examResults.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
          No past tests submitted yet.
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {examResults.map((res) => {
            const matchedContest = contests.find((c) => c.id === res.contestId);
            const scholarshipPool = matchedContest?.prizePerStudent
              ? matchedContest.prizePerStudent * Math.max(1, matchedContest.maxParticipants)
              : 2900;

            return (
              <div
                key={res.id}
                role="button"
                tabIndex={0}
                onClick={() => handleOpenReport(res.id)}
                onKeyDown={(e) => e.key === 'Enter' && handleOpenReport(res.id)}
                className="card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'transform 0.16s ease, box-shadow 0.16s ease',
                }}
              >
                <div
                  style={{
                    height: 4,
                    background: 'linear-gradient(90deg, #1d4ed8 0%, #f97316 100%)',
                  }}
                />

                <div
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
                        background: '#eff6ff',
                        color: '#1e3a8a',
                        fontWeight: 800,
                        fontSize: 15,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {res.categoryCode.slice(0, 1)}
                    </span>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                          {res.contestTitle}
                        </span>
                        <span
                          style={{
                            padding: '2px 9px',
                            borderRadius: 999,
                            background: '#eff6ff',
                            color: '#1e3a8a',
                            fontSize: 10.5,
                            fontWeight: 700,
                          }}
                        >
                          PAST TEST
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginTop: 4,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Trophy size={12} />
                          {matchedContest?.type === 'mega' ? 'Mega Contest' : `${res.categoryCode} Contest`}
                        </span>
                        <span>•</span>
                        <span>{formatSubmittedAt(res.submittedAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                      flexWrap: 'wrap',
                      padding: '10px 16px',
                      borderRadius: 12,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 11, color: '#64748b' }}>Get Scholarship</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1e3a8a' }}>
                        {formatCurrencyINR(scholarshipPool)}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 11, color: '#64748b' }}>Score</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1e3a8a' }}>
                        {res.score} / {res.maxScore} ({res.accuracyPercent}%)
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>All India Rank</div>
                      <span
                        style={{
                          padding: '2px 12px',
                          borderRadius: 999,
                          background: '#ffffff',
                          border: '1px solid #cbd5e1',
                          fontWeight: 800,
                          fontSize: 12,
                          color: '#0f172a',
                          display: 'inline-block',
                        }}
                      >
                        #{res.rank}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
