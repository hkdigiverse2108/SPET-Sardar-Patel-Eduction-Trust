import { useState, type FormEvent } from 'react';
import { Plus, Sparkles, Trash2, Languages } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { Modal } from '@/common/components/Modal';
import { ConfirmDialog } from '@/common/components/ConfirmDialog';
import { Input } from '@/common/components/Input';
import { Select } from '@/common/components/Select';
import { SearchInput } from '@/common/components/SearchInput';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import { ImageFolderUploader } from '@/common/components/ImageFolderUploader';
import type { QuestionFormat, QuestionStatement } from '@/common/types/domain.types';

export function AdminQuestionsPage() {
  const { questions, addQuestion, deleteQuestion, subjects } = useAppData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [rawPaste, setRawPaste] = useState('');
  const [categoryCode, setCategoryCode] = useState<'UPSC' | 'GPSC'>('UPSC');
  const [subject, setSubject] = useState('Indian Polity');
  const [subTopic, setSubTopic] = useState('Preamble');
  const [format, setFormat] = useState<QuestionFormat>('statement');
  const [titleEn, setTitleEn] = useState('');
  const [titleTranslated, setTitleTranslated] = useState('');
  const [statementsText, setStatementsText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOption, setCorrectOption] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [solutionEn, setSolutionEn] = useState('');

  const handleAiParse = () => {
    if (!rawPaste.trim()) {
      showToast('Paste a question first to run AI parser.', 'warning');
      return;
    }
    const lines = rawPaste
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const detectedTitle = lines[0] || '';
    const stmtLines = lines.filter((l) => /^(\d+\.|Statement|Pair)/i.test(l));
    const optLines = lines.filter((l) => /^[A-Da-d][).:]/.test(l));

    setTitleEn(detectedTitle);
    setFormat(lines.some((l) => /pair/i.test(l)) ? 'pair' : stmtLines.length > 0 ? 'statement' : 'direct');
    if (stmtLines.length > 0) {
      setStatementsText(stmtLines.join('\n'));
    }
    if (optLines.length >= 4) {
      setOptA(optLines[0].replace(/^[A-Da-d][).:]\s*/, ''));
      setOptB(optLines[1].replace(/^[A-Da-d][).:]\s*/, ''));
      setOptC(optLines[2].replace(/^[A-Da-d][).:]\s*/, ''));
      setOptD(optLines[3].replace(/^[A-Da-d][).:]\s*/, ''));
    }

    const lower = rawPaste.toLowerCase();
    if (lower.includes('repo') || lower.includes('gdp') || lower.includes('rbi')) {
      setSubject('Indian Economy');
      setSubTopic('Monetary Policy');
    } else if (lower.includes('gujarat') || lower.includes('patan') || lower.includes('vav')) {
      setCategoryCode('GPSC');
      setSubject('Gujarat Heritage & Culture');
      setSubTopic('Architecture & Stepwells');
    } else if (lower.includes('monsoon') || lower.includes('river')) {
      setSubject('Geography');
      setSubTopic('Indian Monsoon');
    } else {
      setSubject('Indian Polity');
      setSubTopic('Preamble');
    }

    showToast('AI extracted Title, Statements, Options & Subject/Sub-topic!', 'success');
  };

  const handleAutoTranslate = () => {
    if (!titleEn.trim()) return;
    const prefix = categoryCode === 'UPSC' ? '[HI Auto] ' : '[GU Auto] ';
    setTitleTranslated(`${prefix}${titleEn}`);
    showToast(
      `Auto-translated to ${categoryCode === 'UPSC' ? 'Hindi' : 'Gujarati'}!`,
      'info'
    );
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() || !optA.trim() || !optB.trim()) return;

    const parsedStatements: QuestionStatement[] = statementsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((text, idx) => ({
        id: `st-${idx + 1}`,
        label: format === 'pair' ? `Pair ${idx + 1}` : `Statement ${idx + 1}`,
        textEn: text.replace(/^(\d+\.|Statement\s*\d+[:.]?|Pair\s*\d+[:.]?)\s*/i, ''),
      }));

    addQuestion({
      categoryCode,
      subject,
      subTopic,
      format,
      titleEn: titleEn.trim(),
      titleHi: categoryCode === 'UPSC' ? titleTranslated || undefined : undefined,
      titleGu: categoryCode === 'GPSC' ? titleTranslated || undefined : undefined,
      statements: parsedStatements,
      options: [
        { key: 'A', textEn: optA.trim() },
        { key: 'B', textEn: optB.trim() },
        { key: 'C', textEn: optC.trim() || 'None' },
        { key: 'D', textEn: optD.trim() || 'All of the above' },
      ],
      correctOption,
      solutionEn: solutionEn.trim() || 'Detailed explanation will be updated.',
      marks: 2,
      negativeMarks: categoryCode === 'UPSC' ? 0.66 : 0.5,
    });

    setIsAddOpen(false);
    setRawPaste('');
    setTitleEn('');
    setTitleTranslated('');
    setStatementsText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setSolutionEn('');
    showToast('Question added to bank!', 'success');
  };

  const filtered = questions.filter((q) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      q.titleEn.toLowerCase().includes(term) ||
      q.subject.toLowerCase().includes(term) ||
      q.subTopic.toLowerCase().includes(term)
    );
  });

  const currentSubTopics = subjects.find((s) => s.name === subject)?.subTopics ?? ['General'];

  return (
    <div>
      <PageHeader
        title="Question Bank & AI Smart Editor"
        subtitle="Paste GPT questions for automatic Subject/Sub-topic tagging, Statement detection, and Hindi/Gujarati support"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Questions' }]}
        actions={
          <Button onClick={() => setIsAddOpen(true)} leftIcon={<Plus size={16} />}>
            Add Question (AI Assisted)
          </Button>
        }
      />

      <div className="card" style={{ marginBottom: 18 }}>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search questions by title, subject, or sub-topic..."
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((q, idx) => (
          <div key={q.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                <Badge variant="primary">#{idx + 1}</Badge>
                <Badge variant="info">{q.categoryCode}</Badge>
                <Badge variant="neutral">{q.subject}</Badge>
                <Badge variant="success">{q.subTopic}</Badge>
                <Badge variant="warning">{q.format.toUpperCase()}</Badge>
              </div>
              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 6 }}>{q.titleEn}</div>
              {q.statements.length > 0 && (
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  {q.statements.length} statements/pairs (Right/Wrong toggles enabled on exam UI)
                </div>
              )}
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Correct Answer: <strong>Option {q.correctOption}</strong>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteId(q.id)}
              aria-label="Delete question"
              style={{ color: 'var(--danger)', alignSelf: 'flex-start' }}
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="AI-Assisted Question Creator"
        subtitle="Paste raw question text from GPT or type manually. Statements are auto-separated from the Title."
        maxWidth={760}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'var(--primary-soft)',
              border: '1px solid var(--primary)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--primary)' }}>
                Quick Paste from GPT / Document
              </span>
              <Button type="button" size="sm" onClick={handleAiParse} leftIcon={<Sparkles size={14} />}>
                Auto-Detect Subject & Parse
              </Button>
            </div>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="Paste full question with numbered statements and A) B) C) D) options..."
              value={rawPaste}
              onChange={(e) => setRawPaste(e.target.value)}
            />
          </div>

          <div className="grid-3" style={{ gap: 12 }}>
            <Select
              label="Exam Category"
              value={categoryCode}
              onChange={(e) => setCategoryCode(e.target.value as 'UPSC' | 'GPSC')}
              options={[
                { label: 'UPSC (EN + HI)', value: 'UPSC' },
                { label: 'GPSC (EN + GU)', value: 'GPSC' },
              ]}
            />
            <Select
              label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              options={subjects.map((s) => ({ label: s.name, value: s.name }))}
            />
            <Select
              label="Sub-Topic"
              value={subTopic}
              onChange={(e) => setSubTopic(e.target.value)}
              options={currentSubTopics.map((t) => ({ label: t, value: t }))}
            />
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <Select
              label="Question Format"
              value={format}
              onChange={(e) => setFormat(e.target.value as QuestionFormat)}
              options={[
                { label: 'Statement Based (Right/Wrong toggles)', value: 'statement' },
                { label: 'Pair Based (Right/Wrong toggles)', value: 'pair' },
                { label: 'Direct MCQ', value: 'direct' },
              ]}
            />
            <Select
              label="Correct Option"
              value={correctOption}
              onChange={(e) => setCorrectOption(e.target.value as 'A' | 'B' | 'C' | 'D')}
              options={[
                { label: 'Option A', value: 'A' },
                { label: 'Option B', value: 'B' },
                { label: 'Option C', value: 'C' },
                { label: 'Option D', value: 'D' },
              ]}
            />
          </div>

          <Input
            label="Question Title (English — No Right/Wrong toggle)"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            required
          />

          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <Input
                label={categoryCode === 'UPSC' ? 'Hindi Translation' : 'Gujarati Translation'}
                value={titleTranslated}
                onChange={(e) => setTitleTranslated(e.target.value)}
                placeholder="Optional or click Auto-Translate"
              />
            </div>
            <Button type="button" variant="secondary" onClick={handleAutoTranslate} leftIcon={<Languages size={15} />}>
              Auto-Translate
            </Button>
          </div>

          <div className="form-field">
            <label className="form-label">Statements / Pairs (One per line — gets Right/Wrong buttons)</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={statementsText}
              onChange={(e) => setStatementsText(e.target.value)}
              placeholder="1. First statement...&#10;2. Second statement..."
            />
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <Input label="Option A" value={optA} onChange={(e) => setOptA(e.target.value)} required />
            <Input label="Option B" value={optB} onChange={(e) => setOptB(e.target.value)} required />
            <Input label="Option C" value={optC} onChange={(e) => setOptC(e.target.value)} required />
            <Input label="Option D" value={optD} onChange={(e) => setOptD(e.target.value)} required />
          </div>

          <div className="form-field">
            <label className="form-label">Detailed Solution Explanation</label>
            <textarea
              className="form-textarea"
              rows={2}
              value={solutionEn}
              onChange={(e) => setSolutionEn(e.target.value)}
              placeholder="Shown on the Solution Screen..."
            />
          </div>

          <ImageFolderUploader
            defaultFolder="questions"
            onUploaded={() => {}}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button type="button" variant="secondary" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Question</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteQuestion(deleteId);
          setDeleteId(null);
          showToast('Question removed from bank.', 'info');
        }}
        title="Delete Question"
        message="Are you sure you want to remove this question from the bank?"
        confirmLabel="Delete"
      />
    </div>
  );
}
