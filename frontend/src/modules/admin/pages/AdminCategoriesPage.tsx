import { useState, type FormEvent } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Input } from '@/common/components/Input';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';

export function AdminCategoriesPage() {
  const { categories, addCategory, toggleCategory, subjects, addSubject } = useAppData();
  const { showToast } = useToast();

  const [catName, setCatName] = useState('');
  const [catCode, setCatCode] = useState('');

  const [subName, setSubName] = useState('');
  const [subTopicsCsv, setSubTopicsCsv] = useState('');

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim() || !catCode.trim()) return;
    addCategory({
      name: catName.trim(),
      code: catCode.trim().toUpperCase(),
      languages: ['en'],
      isActive: true,
    });
    setCatName('');
    setCatCode('');
    showToast('Exam category added to Student Sign-Up options!', 'success');
  };

  const handleAddSubject = (e: FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    const topics = subTopicsCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addSubject({
      name: subName.trim(),
      categoryCode: 'BOTH',
      subTopics: topics.length ? topics : ['General'],
    });
    setSubName('');
    setSubTopicsCsv('');
    showToast('Subject & Sub-topics added!', 'success');
  };

  const handleAiGenerateSubjects = () => {
    const exists = subjects.some((s) => s.name === 'Environment & Ecology');
    if (exists) {
      showToast('UPSC/GPSC AI Subjects already synced!', 'info');
      return;
    }
    addSubject({
      name: 'Environment & Ecology',
      categoryCode: 'BOTH',
      subTopics: ['Biodiversity', 'Climate Change', 'Protected Areas', 'Environmental Acts'],
    });
    addSubject({
      name: 'Science & Technology',
      categoryCode: 'BOTH',
      subTopics: ['Space & ISRO', 'Biotechnology', 'IT & AI', 'Defence Tech'],
    });
    showToast('AI generated UPSC & GPSC Subjects and Sub-topics!', 'success');
  };

  return (
    <div>
      <PageHeader
        title="Exam Categories & AI Subject Taxonomy"
        subtitle="Configure signup options (GPSC, UPSC, Others) and manage subjects & sub-topics"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Categories & Subjects' }]}
        actions={
          <Button variant="secondary" onClick={handleAiGenerateSubjects} leftIcon={<Sparkles size={15} />}>
            AI Auto-Generate UPSC/GPSC Subjects
          </Button>
        }
      />

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
            Signup Exam Categories
          </h3>
          <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 160px' }}>
              <Input
                placeholder="Category Name (e.g. PSI / Constable)"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                required
              />
            </div>
            <div style={{ width: 110 }}>
              <Input
                placeholder="Code (PSI)"
                value={catCode}
                onChange={(e) => setCatCode(e.target.value)}
                required
              />
            </div>
            <Button type="submit" leftIcon={<Plus size={15} />}>
              Add
            </Button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {categories.map((cat) => (
              <div
                key={cat.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface-alt)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{cat.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Code: {cat.code} • Languages: {cat.languages.join(', ').toUpperCase()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className="btn btn-ghost btn-sm"
                >
                  <Badge variant={cat.isActive ? 'success' : 'neutral'}>
                    {cat.isActive ? 'Active on Signup' : 'Hidden'}
                  </Badge>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
            Subjects & Sub-Topics
          </h3>
          <form onSubmit={handleAddSubject} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <Input
              placeholder="Subject Name (e.g. Ethics & Integrity)"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              required
            />
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <Input
                  placeholder="Sub-topics comma-separated (e.g. Emotional Intelligence, Probity)"
                  value={subTopicsCsv}
                  onChange={(e) => setSubTopicsCsv(e.target.value)}
                />
              </div>
              <Button type="submit" leftIcon={<Plus size={15} />}>
                Add Subject
              </Button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340, overflowY: 'auto' }}>
            {subjects.map((sub) => (
              <div
                key={sub.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface-alt)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 13.5 }}>{sub.name}</span>
                  <Badge variant="primary">{sub.subTopics.length} sub-topics</Badge>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {sub.subTopics.map((t) => (
                    <Badge key={t} variant="neutral">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
