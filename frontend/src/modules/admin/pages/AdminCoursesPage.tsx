import { useState, type ChangeEvent, type FormEvent } from 'react';
import { BookOpen, Edit3, Plus, Trash2, Upload, Video } from 'lucide-react';
import apiClient from '@/common/api/apiClient';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { Modal } from '@/common/components/Modal';
import { Input } from '@/common/components/Input';
import { Select } from '@/common/components/Select';
import { SearchInput } from '@/common/components/SearchInput';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';

export function AdminCoursesPage() {
  const { courses, addCourse, addLectureToCourse, updateLectureInCourse, deleteLectureFromCourse } =
    useAppData();
  const { showToast } = useToast();

  const [isCourseModal, setIsCourseModal] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [courseTitle, setCourseTitle] = useState('');
  const [categoryCode, setCategoryCode] = useState<'UPSC' | 'GPSC'>('UPSC');
  const [instructor, setInstructor] = useState('');
  const [description, setDescription] = useState('');

  const [lectureCourseId, setLectureCourseId] = useState<string | null>(null);
  const [editingLectureId, setEditingLectureId] = useState<string | null>(null);
  const [lecTitle, setLecTitle] = useState('');
  const [lecDuration, setLecDuration] = useState('30');
  const [lecUrl, setLecUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
  const [lecDesc, setLecDesc] = useState('');
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const handleVideoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiClient.post('/upload?folder=courses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrl = res.data?.data?.url;
      if (uploadedUrl) {
        setLecUrl(uploadedUrl);
        showToast('Video uploaded successfully!', 'success');
      } else {
        setLecUrl(URL.createObjectURL(file));
        showToast('Local video selected!', 'info');
      }
    } catch {
      setLecUrl(URL.createObjectURL(file));
      showToast('Local video selected for preview!', 'info');
    } finally {
      setUploadingVideo(false);
    }
  };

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

      <div
        className="card"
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
          placeholder="Search courses by title or instructor..."
        />
        <div style={{ minWidth: 165 }}>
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
      </div>

      <div className="grid-2">
        {courses
          .filter((course) => {
            const q = search.trim().toLowerCase();
            const matchSearch =
              !q ||
              course.title.toLowerCase().includes(q) ||
              course.instructor.toLowerCase().includes(q) ||
              course.description.toLowerCase().includes(q);
            const matchCat = catFilter === 'ALL' || course.categoryCode === catFilter;
            return matchSearch && matchCat;
          })
          .map((course) => {
          const accent = course.categoryCode === 'GPSC' ? '#2563eb' : '#ea580c';
          const totalMins = course.lectures.reduce((s, l) => s + (l.durationMinutes || 0), 0);
          return (
          <div key={course.id} className="card card-hover" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: 4, background: accent }} />
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <Badge variant={course.categoryCode === 'GPSC' ? 'info' : 'primary'}>{course.categoryCode}</Badge>
                  <Badge variant="neutral">{course.lectures.length} Lectures · {totalMins} mins</Badge>
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 800, marginTop: 8 }}>{course.title}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  Instructor: <strong>{course.instructor}</strong>
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingLectureId(null);
                  setLecTitle('');
                  setLecDuration('30');
                  setLecUrl('');
                  setLecDesc('');
                  setLectureCourseId(course.id);
                }}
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                      {lec.durationMinutes} min
                    </span>
                    <button
                      type="button"
                      title="Edit Lecture / Replace Video"
                      onClick={() => {
                        setEditingLectureId(lec.id);
                        setLecTitle(lec.title);
                        setLecDuration(String(lec.durationMinutes));
                        setLecUrl(lec.videoUrl || '');
                        setLecDesc(lec.description || '');
                        setLectureCourseId(course.id);
                      }}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        border: '1px solid var(--border-color)',
                        background: '#ecfdf5',
                        color: '#059669',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      type="button"
                      title="Delete Lecture"
                      onClick={() => {
                        deleteLectureFromCourse(course.id, lec.id);
                        showToast('Lecture deleted.', 'success');
                      }}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        border: '1px solid var(--border-color)',
                        background: '#fef2f2',
                        color: '#dc2626',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            </div>
          </div>
        );
        })}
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

      <Modal
        isOpen={Boolean(lectureCourseId)}
        onClose={() => {
          setLectureCourseId(null);
          setEditingLectureId(null);
        }}
        title={editingLectureId ? 'Edit Lecture' : 'Add Lecture'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!lectureCourseId || !lecTitle.trim() || !lecUrl.trim()) return;
            const payload = {
              title: lecTitle.trim(),
              durationMinutes: Math.max(1, Number(lecDuration) || 30),
              videoUrl: lecUrl.trim(),
              description: lecDesc.trim(),
            };
            if (editingLectureId) {
              updateLectureInCourse(lectureCourseId, editingLectureId, payload);
              showToast('Lecture updated!', 'success');
            } else {
              addLectureToCourse(lectureCourseId, payload);
              showToast('Lecture added to course!', 'success');
            }
            setLectureCourseId(null);
            setEditingLectureId(null);
            setLecTitle('');
            setLecUrl('');
            setLecDesc('');
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <Input label="Lecture Title" value={lecTitle} onChange={(e) => setLecTitle(e.target.value)} required />
          <div className="grid-2" style={{ gap: 12 }}>
            <Input
              label="Duration (Minutes)"
              type="number"
              min={1}
              value={lecDuration}
              onChange={(e) => setLecDuration(e.target.value)}
            />
            <Input label="Video URL" value={lecUrl} onChange={(e) => setLecUrl(e.target.value)} required />
          </div>
          <div className="form-field">
            <label className="form-label">Or Choose Video File from Local Storage</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 14px',
                  borderRadius: 10,
                  border: '1px dashed var(--border-strong)',
                  background: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  width: 'fit-content',
                }}
              >
                <Upload size={15} />
                <span>{uploadingVideo ? 'Uploading video...' : lecUrl ? 'Replace Video File' : 'Choose Video File'}</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  style={{ display: 'none' }}
                />
              </label>

              {lecUrl && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setLecUrl('')}
                >
                  Remove Video
                </Button>
              )}
            </div>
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
            <Button type="submit">{editingLectureId ? 'Update Lecture' : 'Add Lecture'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
