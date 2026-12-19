import { useState } from 'react';
import { CheckCircle2, Circle, PlayCircle } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';

export function StudentCoursesPage() {
  const { courses, toggleLectureComplete } = useAppData();
  const { showToast } = useToast();

  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? '');
  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  const [selectedLectureId, setSelectedLectureId] = useState(activeCourse?.lectures[0]?.id ?? '');

  const activeLecture =
    activeCourse?.lectures.find((l) => l.id === selectedLectureId) ?? activeCourse?.lectures[0];

  const completedCount = activeCourse?.lectures.filter((l) => l.isCompleted).length ?? 0;
  const totalLectures = activeCourse?.lectures.length ?? 0;
  const progressPct = totalLectures ? Math.round((completedCount / totalLectures) * 100) : 0;

  return (
    <div>
      <PageHeader
        title="Courses & Lecture Player"
        subtitle="Watch reference lectures, track progress, and mark lectures as completed"
        breadcrumbs={[{ label: 'Student' }, { label: 'Courses & Lectures' }]}
      />

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
        {courses.map((crs) => (
          <button
            key={crs.id}
            type="button"
            onClick={() => {
              setSelectedCourseId(crs.id);
              setSelectedLectureId(crs.lectures[0]?.id ?? '');
            }}
            className={crs.id === activeCourse?.id ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
          >
            {crs.title}
          </button>
        ))}
      </div>

      {activeCourse && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) minmax(280px, 1fr)', gap: 20 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {activeLecture ? (
              <>
                <video
                  key={activeLecture.id}
                  controls
                  style={{
                    width: '100%',
                    borderRadius: 12,
                    background: '#000',
                    maxHeight: 380,
                  }}
                  src={activeLecture.videoUrl}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h2 style={{ fontSize: 18, fontWeight: 700 }}>{activeLecture.title}</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                      {activeCourse.instructor} • {activeLecture.durationMinutes} mins
                    </p>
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
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  {activeLecture.description}
                </p>
              </>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No lectures uploaded in this course yet.</p>
            )}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, alignSelf: 'start' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>Course Progress</span>
                <Badge variant="success">{progressPct}%</Badge>
              </div>
              <div style={{ height: 8, borderRadius: 999, background: 'var(--bg-hover)', overflow: 'hidden' }}>
                <div className="animated-bar" style={{ width: `${progressPct}%`, height: '100%', background: 'var(--success)' }} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                {completedCount} of {totalLectures} lectures completed
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeCourse.lectures.map((lec) => {
                const isSelected = lec.id === activeLecture?.id;
                return (
                  <button
                    key={lec.id}
                    type="button"
                    onClick={() => setSelectedLectureId(lec.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
                      background: isSelected ? 'var(--primary-soft)' : 'var(--bg-surface-alt)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {lec.isCompleted ? (
                        <CheckCircle2 size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />
                      ) : isSelected ? (
                        <PlayCircle size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                      ) : (
                        <Circle size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                      )}
                      <span style={{ fontSize: 13, fontWeight: isSelected ? 700 : 500 }}>{lec.title}</span>
                    </div>
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)', flexShrink: 0 }}>
                      {lec.durationMinutes}m
                    </span>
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
