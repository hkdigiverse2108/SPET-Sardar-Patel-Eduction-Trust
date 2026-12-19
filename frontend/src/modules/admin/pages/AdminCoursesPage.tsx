import { useState, type FormEvent } from 'react';
import { BookOpen, Plus, Video } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { Modal } from '@/common/components/Modal';
import { Input } from '@/common/components/Input';
import { Select } from '@/common/components/Select';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';

export function AdminCoursesPage() {
  const { courses, addCourse, addLectureToCourse } = useAppData();
  const { showToast } = useToast();

  const [isCourseModal, setIsCourseModal] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [categoryCode, setCategoryCode] = useState<'UPSC' | 'GPSC'>('UPSC');
  const [instructor, setInstructor] = useState('');
  const [description, setDescription] = useState('');

  const [lectureCourseId, setLectureCourseId] = useState<string | null>(null);
  const [lecTitle, setLecTitle] = useState('');
  const [lecDuration, setLecDuration] = useState(30);
  const [lecUrl, setLecUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
  const [lecDesc, setLecDesc] = useState('');

  const handleCreateCourse = (e: FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;
    addCourse({
      title: courseTitle.trim(),
      categoryCode,
      instructor: instructor.trim() || 'SPET Faculty',
      description: description.trim(),
      thumbnailColor: categoryCode === 'UPSC' ? '#4f46e5' : '#0ea5e9',
    });
    setIsCourseModal(false);
    setCourseTitle('');
    setInstructor('');
    setDescription('');
    showToast('Course created!', 'success');
  };

  const handleAddLecture = (e: FormEvent) => {
    e.preventDefault();
    if (!lectureCourseId || !lecTitle.trim()) return;
    addLectureToCourse(lectureCourseId, {
      title: lecTitle.trim(),
      durationMinutes: Number(lecDuration),
      videoUrl: lecUrl.trim(),
      description: lecDesc.trim(),
    });
    setLectureCourseId(null);
    setLecTitle('');
    setLecDesc('');
    showToast('Lecture uploaded to course!', 'success');
  };

  return (
    <div>
      <PageHeader
        title="Course & Lecture Management"
        subtitle="Upload reference lecture series for students with progress tracking"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Courses' }]}
        actions={
          <Button onClick={() => setIsCourseModal(true)} leftIcon={<Plus size={16} />}>
            Create Course
          </Button>
        }
      />

      <div className="grid-2">
        {courses.map((course) => (
          <div key={course.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <Badge variant="primary">{course.categoryCode}</Badge>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginTop: 8 }}>{course.title}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  Instructor: {course.instructor}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setLectureCourseId(course.id)}
                leftIcon={<Video size={14} />}
              >
                + Add Lecture
              </Button>
            </div>

            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{course.description}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {course.lectures.map((lec) => (
                <div
                  key={lec.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'var(--bg-surface-alt)',
                    border: '1px solid var(--border-color)',
                    fontSize: 13,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
                    <BookOpen size={14} style={{ color: 'var(--primary)' }} />
                    {lec.title}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{lec.durationMinutes} min</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isCourseModal} onClose={() => setIsCourseModal(false)} title="Create New Course">
        <form onSubmit={handleCreateCourse} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Course Title" value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} required />
          <div className="grid-2" style={{ gap: 12 }}>
            <Select
              label="Category"
              value={categoryCode}
              onChange={(e) => setCategoryCode(e.target.value as 'UPSC' | 'GPSC')}
              options={[
                { label: 'UPSC', value: 'UPSC' },
                { label: 'GPSC', value: 'GPSC' },
              ]}
            />
            <Input label="Instructor" value={instructor} onChange={(e) => setInstructor(e.target.value)} required />
          </div>
          <div className="form-field">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button type="button" variant="secondary" onClick={() => setIsCourseModal(false)}>Cancel</Button>
            <Button type="submit">Create Course</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(lectureCourseId)} onClose={() => setLectureCourseId(null)} title="Add Lecture">
        <form onSubmit={handleAddLecture} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Lecture Title" value={lecTitle} onChange={(e) => setLecTitle(e.target.value)} required />
          <div className="grid-2" style={{ gap: 12 }}>
            <Input
              label="Duration (Minutes)"
              type="number"
              min={1}
              value={lecDuration}
              onChange={(e) => setLecDuration(Number(e.target.value))}
            />
            <Input label="Video URL" value={lecUrl} onChange={(e) => setLecUrl(e.target.value)} required />
          </div>
          <div className="form-field">
            <label className="form-label">Lecture Notes / Description</label>
            <textarea
              className="form-textarea"
              rows={2}
              value={lecDesc}
              onChange={(e) => setLecDesc(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button type="button" variant="secondary" onClick={() => setLectureCourseId(null)}>Cancel</Button>
            <Button type="submit">Add Lecture</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
