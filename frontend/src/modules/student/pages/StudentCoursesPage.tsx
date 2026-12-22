import { useState } from 'react';
import { BookOpen, CheckCircle2, Circle, Clock, PlayCircle, User } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { SearchInput } from '@/common/components/SearchInput';
import { Select } from '@/common/components/Select';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import '../student.css';

export function StudentCoursesPage() {
  const { courses, toggleLectureComplete } = useAppData();
  const { showToast } = useToast();

  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? '');
  const [courseSearch, setCourseSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [lectureStatus, setLectureStatus] = useState('ALL');

  const filteredCourses = courses.filter((crs) => {
    const q = courseSearch.trim().toLowerCase();
    const matchCat = catFilter === 'ALL' || crs.categoryCode === catFilter;
    const matchSearch =
      !q ||
      crs.title.toLowerCase().includes(q) ||
      crs.instructor.toLowerCase().includes(q) ||
      crs.lectures.some((l) => l.title.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  const activeCourse =
    filteredCourses.find((c) => c.id === selectedCourseId) ?? filteredCourses[0] ?? courses[0];
  const [selectedLectureId, setSelectedLectureId] = useState(activeCourse?.lectures[0]?.id ?? '');
  const [showVideo, setShowVideo] = useState(false);

  const visibleLectures = (activeCourse?.lectures ?? []).filter((lec) => {
    const q = courseSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      lec.title.toLowerCase().includes(q) ||
      (lec.description || '').toLowerCase().includes(q) ||
      activeCourse?.title.toLowerCase().includes(q);
    const matchStatus =
      lectureStatus === 'ALL' ||
      (lectureStatus === 'COMPLETED' ? lec.isCompleted : !lec.isCompleted);
    return matchSearch && matchStatus;
  });

  const activeLecture =
    activeCourse?.lectures.find((l) => l.id === selectedLectureId) ?? activeCourse?.lectures[0];

  const completedCount = activeCourse?.lectures.filter((l) => l.isCompleted).length ?? 0;
  const totalLectures = activeCourse?.lectures.length ?? 0;
  const totalMinutes =
    activeCourse?.lectures.reduce((sum, l) => sum + (l.durationMinutes || 0), 0) ?? 0;
  const progressPct = totalLectures ? Math.round((completedCount / totalLectures) * 100) : 0;

  return (
    <div>
      <div className="student-animate">
        <PageHeader
          title="Courses & Lecture Player"
          subtitle="Watch reference lectures, track progress, and mark lectures as completed"
          breadcrumbs={[{ label: 'Student' }, { label: 'Courses & Lectures' }]}
        />
      </div>

      <div
        className="card student-animate student-delay-1"
        style={{
          marginBottom: 16,
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <SearchInput
          value={courseSearch}
          onChange={setCourseSearch}
          placeholder="Search courses or lectures..."
        />
        <div style={{ minWidth: 160 }}>
          <Select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            options={[
              { label: 'All Categories', value: 'ALL' },
              { label: 'UPSC', value: 'UPSC' },
              { label: 'GPSC', value: 'GPSC' },
            ]}
          />
        </div>
        <div style={{ minWidth: 165 }}>
          <Select
            value={lectureStatus}
            onChange={(e) => setLectureStatus(e.target.value)}
            options={[
              { label: 'All Lectures', value: 'ALL' },
              { label: 'Completed', value: 'COMPLETED' },
              { label: 'Pending', value: 'PENDING' },
            ]}
          />
        </div>
      </div>

      <div className="student-animate student-delay-1" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
        {filteredCourses.map((crs) => (
          <button
            key={crs.id}
            type="button"
            onClick={() => {
              setSelectedCourseId(crs.id);
              setSelectedLectureId(crs.lectures[0]?.id ?? '');
              setShowVideo(false);
            }}
            className={crs.id === activeCourse?.id ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
          >
            <BookOpen size={14} />
            <span>{crs.title}</span>
          </button>
        ))}
      </div>

      {activeCourse && (
        <div className="student-course-layout student-animate student-delay-2">
          {/* Left: Cinema Video Player + Lecture Details */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {activeLecture ? (
              <>
                {showVideo ? (
                  <video
                    key={activeLecture.id}
                    controls
                    autoPlay
                    className="student-video-frame"
                    src={activeLecture.videoUrl}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowVideo(true)}
                    className="student-video-frame"
                    style={{
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 12,
                      color: '#ffffff',
                      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                    }}
                  >
                    <span
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 8px 24px rgba(234, 88, 12, 0.45)',
                      }}
                    >
                      <PlayCircle size={34} />
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>{activeLecture.title}</span>
                    <span style={{ fontSize: 12.5, opacity: 0.75 }}>
                      Click to load &amp; play video · {activeLecture.durationMinutes} mins
                    </span>
                  </button>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 14,
                    paddingTop: 4,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                      <Badge variant="primary">{activeCourse.categoryCode}</Badge>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={13} /> {activeLecture.durationMinutes} mins
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <User size={13} /> {activeCourse.instructor}
                      </span>
                    </div>
                    <h2 style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>
                      {activeLecture.title}
                    </h2>
                  </div>

                  <Button
                    variant={activeLecture.isCompleted ? 'secondary' : 'primary'}
                    leftIcon={<CheckCircle2 size={16} />}
                    onClick={() => {
                      toggleLectureComplete(activeCourse.id, activeLecture.id);
                      showToast(
                        activeLecture.isCompleted
                          ? 'Lecture unmarked'
                          : 'Lecture marked as completed!',
                        'success'
                      );
                    }}
                  >
                    {activeLecture.isCompleted ? 'Completed ✓' : 'Mark as Completed'}
                  </Button>
                </div>

                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 14,
                    background: 'var(--bg-surface-alt)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 4 }}>
                    About this lecture
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {activeLecture.description || 'No description provided for this lecture.'}
                  </p>
                </div>
              </>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No lectures uploaded in this course yet.</p>
            )}
          </div>

          {/* Right: Course Progress + Full-Height Playlist */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18, height: '100%' }}>
            <div
              style={{
                padding: '16px',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #111315 0%, #2a1810 100%)',
                color: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontWeight: 700, fontSize: 14.5 }}>Course Progress</span>
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    background: 'rgba(16, 185, 129, 0.2)',
                    color: '#6ee7b7',
                  }}
                >
                  {progressPct}%
                </span>
              </div>
              <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
                <div
                  className="animated-bar"
                  style={{ width: `${progressPct}%`, height: '100%', background: '#34d399', borderRadius: 999 }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 8 }}>
                <span>{completedCount} of {totalLectures} lectures completed</span>
                <span>{totalMinutes}m total</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 2 }}>
                Lecture Playlist ({visibleLectures.length})
              </div>
              {visibleLectures.map((lec, idx) => {
                const isSelected = lec.id === activeLecture?.id;
                return (
                  <button
                    key={lec.id}
                    type="button"
                    onClick={() => {
                      setSelectedLectureId(lec.id);
                      setShowVideo(false);
                    }}
                    className={`student-lecture-btn${isSelected ? ' is-active' : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      {lec.isCompleted ? (
                        <CheckCircle2 size={17} style={{ color: 'var(--success)', flexShrink: 0 }} />
                      ) : isSelected ? (
                        <PlayCircle size={17} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                      ) : (
                        <Circle size={17} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: isSelected ? 700 : 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {lec.title}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Lecture {idx + 1} · {lec.durationMinutes} mins
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
