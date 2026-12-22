import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Edit3,
  Eye,
  Languages,
  Minus,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { Modal } from '@/common/components/Modal';
import { Select } from '@/common/components/Select';
import { ConfirmDialog } from '@/common/components/ConfirmDialog';
import { SearchInput } from '@/common/components/SearchInput';
import { ImageFolderUploader } from '@/common/components/ImageFolderUploader';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import type {
  BackendQuestionType,
  QuestionFormat,
  QuestionItem,
  QuestionStatement,
} from '@/common/types/domain.types';

type PageView = 'contests' | 'list' | 'form';
type CategoryType = 'concept' | 'aptitude' | 'random';

const QUESTION_TYPES: Array<{ id: BackendQuestionType; label: string }> = [
  { id: 'normal', label: 'Normal' },
  { id: 'statement', label: 'Statement' },
  { id: 'pair', label: 'Pair' },
  { id: 'normal-csat', label: 'Normal-Csat' },
  { id: 'statement-csat', label: 'Statement-Csat' },
];

const CATEGORY_TYPES: Array<{ id: CategoryType; label: string }> = [
  { id: 'concept', label: 'Concept' },
  { id: 'aptitude', label: 'Aptitude' },
  { id: 'random', label: 'Random' },
];

interface StatementDraft {
  id: string;
  label: string;
  textEn: string;
  textSecondary: string;
  imageUrl: string;
}

const fieldStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--border-color)',
  background: 'var(--bg-surface)',
  color: 'var(--text-primary)',
  fontSize: 13.5,
  outline: 'none',
  boxSizing: 'border-box' as const,
};

const labelStyle = {
  display: 'block',
  fontSize: 12.5,
  fontWeight: 700,
  color: 'var(--text-secondary)',
  marginBottom: 6,
};

export function AdminQuestionsPage() {
  const { questions, addQuestion, updateQuestion, deleteQuestion, subjects, contests } = useAppData();
  const { showToast } = useToast();

  const [view, setView] = useState<PageView>('contests');
  const [activeContestId, setActiveContestId] = useState<string>('ALL');

  // Contest cards search & filter
  const [contestSearch, setContestSearch] = useState('');
  const [contestCatFilter, setContestCatFilter] = useState<'ALL' | 'UPSC' | 'GPSC'>('ALL');
  const [contestTypeFilter, setContestTypeFilter] = useState<string>('ALL');

  // List filters
  const [search, setSearch] = useState('');
  const [subTopicFilter, setSubTopicFilter] = useState('ALL');
  const [catTypeFilter, setCatTypeFilter] = useState<'ALL' | CategoryType>('ALL');
  const [previewQuestion, setPreviewQuestion] = useState<QuestionItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // AI Quick Parse modal
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [rawPaste, setRawPaste] = useState('');

  // Add / Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contestId, setContestId] = useState<string>('');
  const [categoryCode, setCategoryCode] = useState<'UPSC' | 'GPSC'>('UPSC');
  const [subject, setSubject] = useState('Indian Polity');
  const [subTopic, setSubTopic] = useState('Preamble');
  const [categoryType, setCategoryType] = useState<CategoryType>('concept');
  const [questionType, setQuestionType] = useState<BackendQuestionType>('statement');
  const [marks, setMarks] = useState('2');
  const [negativeMarks, setNegativeMarks] = useState('0.66');

  // English section
  const [titleEn, setTitleEn] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [lastQuestionEn, setLastQuestionEn] = useState(
    'Which of the statements given above is/are correct?'
  );
  const [statements, setStatements] = useState<StatementDraft[]>([
    { id: 's1', label: 'Statement 1', textEn: '', textSecondary: '', imageUrl: '' },
  ]);
  const [pairColumns, setPairColumns] = useState<string[]>(['Pair 1', 'Pair 2']);
  const [pairRows, setPairRows] = useState<string[][]>([['', '']]);
  const [optAEn, setOptAEn] = useState('');
  const [optBEn, setOptBEn] = useState('');
  const [optCEn, setOptCEn] = useState('');
  const [optDEn, setOptDEn] = useState('');
  const [optAImg, setOptAImg] = useState('');
  const [optBImg, setOptBImg] = useState('');
  const [optCImg, setOptCImg] = useState('');
  const [optDImg, setOptDImg] = useState('');
  const [correctOption, setCorrectOption] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [solutionEn, setSolutionEn] = useState('');
  const [solutionImageUrl, setSolutionImageUrl] = useState('');

  // Secondary language section (Hindi for UPSC, Gujarati for GPSC)
  const [showSecondaryLang, setShowSecondaryLang] = useState(true);
  const [titleSecondary, setTitleSecondary] = useState('');
  const [lastQuestionSecondary, setLastQuestionSecondary] = useState('');
  const [pairColumnsSec, setPairColumnsSec] = useState<string[]>(['Pair 1', 'Pair 2']);
  const [pairRowsSec, setPairRowsSec] = useState<string[][]>([['', '']]);
  const [optASec, setOptASec] = useState('');
  const [optBSec, setOptBSec] = useState('');
  const [optCSec, setOptCSec] = useState('');
  const [optDSec, setOptDSec] = useState('');
  const [solutionSecondary, setSolutionSecondary] = useState('');

  const secondaryLangName = categoryCode === 'GPSC' ? 'Gujarati' : 'Hindi';
  const isCsat = questionType === 'normal-csat' || questionType === 'statement-csat';
  const isStatementType = questionType === 'statement' || questionType === 'statement-csat';
  const isPairType = questionType === 'pair';

  const subjectCards = useMemo(() => {
    const names = new Set<string>(subjects.map((s) => s.name));
    questions.forEach((q) => {
      if (q.subject) names.add(q.subject);
    });
    return Array.from(names).map((name) => ({
      name,
      count: questions.filter((q) => q.subject === name).length,
    }));
  }, [questions, subjects]);

  const filteredContestCards = useMemo(() => {
    const q = contestSearch.trim().toLowerCase();
    return contests.filter((c) => {
      const matchCat = contestCatFilter === 'ALL' || c.categoryCode === contestCatFilter;
      const matchType = contestTypeFilter === 'ALL' || c.type === contestTypeFilter;
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.subjects.some((s) => s.toLowerCase().includes(q));
      return matchCat && matchType && matchSearch;
    });
  }, [contestCatFilter, contestSearch, contestTypeFilter, contests]);

  const activeContest = useMemo(
    () => contests.find((c) => c.id === activeContestId) ?? null,
    [activeContestId, contests]
  );

  const subjectQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchContest =
        activeContestId === 'ALL'
          ? true
          : activeContestId === 'GENERAL'
          ? !q.contestId
          : q.contestId === activeContestId;
      const matchSubTopic = subTopicFilter === 'ALL' || q.subTopic === subTopicFilter;
      const matchCatType =
        catTypeFilter === 'ALL' || (q.categoryType || 'concept') === catTypeFilter;
      const s = search.trim().toLowerCase();
      const matchSearch =
        !s ||
        q.titleEn.toLowerCase().includes(s) ||
        q.subTopic.toLowerCase().includes(s) ||
        q.subject.toLowerCase().includes(s) ||
        q.statements.some((st) => st.textEn.toLowerCase().includes(s));
      return matchContest && matchSubTopic && matchCatType && matchSearch;
    });
  }, [activeContestId, catTypeFilter, questions, search, subTopicFilter]);

  const availableSubTopics = useMemo(() => {
    const set = new Set<string>();
    questions
      .filter((q) =>
        activeContestId === 'ALL'
          ? true
          : activeContestId === 'GENERAL'
          ? !q.contestId
          : q.contestId === activeContestId
      )
      .forEach((q) => q.subTopic && set.add(q.subTopic));
    return Array.from(set);
  }, [activeContestId, questions]);

  const resetForm = (presetContestId?: string) => {
    const targetId = presetContestId ?? activeContestId;
    const chosenContest = contests.find((c) => c.id === targetId);
    setEditingId(null);
    setContestId(chosenContest ? chosenContest.id : '');
    setCategoryCode(chosenContest ? chosenContest.categoryCode : 'UPSC');
    setSubject(
      chosenContest &&
        chosenContest.subjects.length === 1 &&
        chosenContest.subjects[0] !== 'Full Mixed Subject'
        ? chosenContest.subjects[0]
        : subjects[0]?.name || 'Indian Polity'
    );
    setSubTopic('General');
    setCategoryType('concept');
    setQuestionType('statement');
    setMarks('2');
    setNegativeMarks('0.66');
    setTitleEn('');
    setImageUrl('');
    setLastQuestionEn('Which of the statements given above is/are correct?');
    setStatements([{ id: 's1', label: 'Statement 1', textEn: '', textSecondary: '', imageUrl: '' }]);
    setPairColumns(['Pair 1', 'Pair 2']);
    setPairRows([['', '']]);
    setOptAEn('');
    setOptBEn('');
    setOptCEn('');
    setOptDEn('');
    setOptAImg('');
    setOptBImg('');
    setOptCImg('');
    setOptDImg('');
    setCorrectOption('A');
    setSolutionEn('');
    setSolutionImageUrl('');
    setTitleSecondary('');
    setLastQuestionSecondary('');
    setPairColumnsSec(['Pair 1', 'Pair 2']);
    setPairRowsSec([['', '']]);
    setOptASec('');
    setOptBSec('');
    setOptCSec('');
    setOptDSec('');
    setSolutionSecondary('');
  };

  const openCreateForm = (presetContestId?: string) => {
    resetForm(presetContestId ?? activeContestId);
    setView('form');
  };

  const openEditForm = (q: QuestionItem) => {
    setEditingId(q.id);
    setContestId(q.contestId || '');
    setCategoryCode(q.categoryCode);
    setSubject(q.subject);
    setSubTopic(q.subTopic);
    setCategoryType(q.categoryType || 'concept');
    const resolvedType: BackendQuestionType =
      q.questionType ||
      (q.format === 'direct' ? 'normal' : q.format === 'pair' ? 'pair' : 'statement');
    setQuestionType(resolvedType);
    setMarks(String(q.marks));
    setNegativeMarks(String(q.negativeMarks));
    setTitleEn(q.titleEn);
    setImageUrl(q.imageUrl || '');
    setLastQuestionEn(q.lastQuestionEn || '');

    setStatements(
      q.statements.length > 0
        ? q.statements.map((s, idx) => ({
            id: s.id || `s${idx + 1}`,
            label: s.label || `Statement ${idx + 1}`,
            textEn: s.textEn,
            textSecondary: (q.categoryCode === 'GPSC' ? s.textGu : s.textHi) || '',
            imageUrl: s.imageUrl || '',
          }))
        : [{ id: 's1', label: 'Statement 1', textEn: '', textSecondary: '', imageUrl: '' }]
    );

    setPairColumns(q.pairColumns && q.pairColumns.length > 0 ? q.pairColumns : ['Pair 1', 'Pair 2']);
    setPairRows(q.pairRows && q.pairRows.length > 0 ? q.pairRows : [['', '']]);

    const optMap = new Map(q.options.map((o) => [o.key, o]));
    setOptAEn(optMap.get('A')?.textEn || '');
    setOptBEn(optMap.get('B')?.textEn || '');
    setOptCEn(optMap.get('C')?.textEn || '');
    setOptDEn(optMap.get('D')?.textEn || '');
    setOptAImg(optMap.get('A')?.imageUrl || '');
    setOptBImg(optMap.get('B')?.imageUrl || '');
    setOptCImg(optMap.get('C')?.imageUrl || '');
    setOptDImg(optMap.get('D')?.imageUrl || '');
    setCorrectOption(q.correctOption);
    setSolutionEn(q.solutionEn);
    setSolutionImageUrl(q.solutionImageUrl || '');

    const isGpsc = q.categoryCode === 'GPSC';
    setTitleSecondary((isGpsc ? q.titleGu : q.titleHi) || '');
    setLastQuestionSecondary((isGpsc ? q.lastQuestionGu : q.lastQuestionHi) || '');
    const secCols = isGpsc ? q.pairColumnsGu : q.pairColumnsHi;
    const secRows = isGpsc ? q.pairRowsGu : q.pairRowsHi;
    setPairColumnsSec(
      secCols && secCols.length > 0
        ? secCols
        : q.pairColumns && q.pairColumns.length > 0
        ? q.pairColumns
        : ['Pair 1', 'Pair 2']
    );
    setPairRowsSec(
      secRows && secRows.length > 0
        ? secRows
        : q.pairRows && q.pairRows.length > 0
        ? q.pairRows.map((r) => r.map(() => ''))
        : [['', '']]
    );
    setOptASec((isGpsc ? optMap.get('A')?.textGu : optMap.get('A')?.textHi) || '');
    setOptBSec((isGpsc ? optMap.get('B')?.textGu : optMap.get('B')?.textHi) || '');
    setOptCSec((isGpsc ? optMap.get('C')?.textGu : optMap.get('C')?.textHi) || '');
    setOptDSec((isGpsc ? optMap.get('D')?.textGu : optMap.get('D')?.textHi) || '');
    setSolutionSecondary((isGpsc ? q.solutionGu : q.solutionHi) || '');
    setView('form');
  };

  const handleAutoTranslate = () => {
    if (!titleEn.trim()) {
      showToast('Enter English question first.', 'warning');
      return;
    }
    const prefix = categoryCode === 'UPSC' ? '[HI] ' : '[GU] ';
    setTitleSecondary(`${prefix}${titleEn}`);
    if (lastQuestionEn) setLastQuestionSecondary(`${prefix}${lastQuestionEn}`);
    if (optAEn) setOptASec(`${prefix}${optAEn}`);
    if (optBEn) setOptBSec(`${prefix}${optBEn}`);
    if (optCEn) setOptCSec(`${prefix}${optCEn}`);
    if (optDEn) setOptDSec(`${prefix}${optDEn}`);
    if (solutionEn) setSolutionSecondary(`${prefix}${solutionEn}`);
    setStatements((prev) =>
      prev.map((s) => ({
        ...s,
        textSecondary: s.textEn ? `${prefix}${s.textEn}` : s.textSecondary,
      }))
    );
    setPairColumnsSec(pairColumns.map((c) => (c ? `${prefix}${c}` : '')));
    setPairRowsSec(pairRows.map((row) => row.map((cell) => (cell ? `${prefix}${cell}` : ''))));
    showToast(`Pre-filled ${secondaryLangName} fields for review!`, 'info');
  };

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

    resetForm(activeContestId);
    setTitleEn(detectedTitle);
    if (lines.some((l) => /pair/i.test(l))) {
      setQuestionType('pair');
    } else if (stmtLines.length > 0) {
      setQuestionType('statement');
      setStatements(
        stmtLines.map((line, idx) => ({
          id: `s${idx + 1}`,
          label: `Statement ${idx + 1}`,
          textEn: line.replace(/^(\d+\.|Statement\s*\d+:?)\s*/i, ''),
          textSecondary: '',
          imageUrl: '',
        }))
      );
    } else {
      setQuestionType('normal');
    }

    if (optLines.length >= 4) {
      setOptAEn(optLines[0].replace(/^[A-Da-d][).:]\s*/, ''));
      setOptBEn(optLines[1].replace(/^[A-Da-d][).:]\s*/, ''));
      setOptCEn(optLines[2].replace(/^[A-Da-d][).:]\s*/, ''));
      setOptDEn(optLines[3].replace(/^[A-Da-d][).:]\s*/, ''));
    }

    setIsAiOpen(false);
    setRawPaste('');
    setView('form');
    showToast('AI parsed question into the form!', 'success');
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() || !optAEn.trim() || !optBEn.trim() || !optCEn.trim() || !optDEn.trim()) {
      showToast('Please fill the English question and all 4 options (A–D).', 'warning');
      return;
    }

    const format: QuestionFormat =
      questionType === 'pair'
        ? 'pair'
        : questionType === 'normal' || questionType === 'normal-csat'
        ? 'direct'
        : 'statement';

    let finalStatements: QuestionStatement[] = [];
    if (isStatementType) {
      finalStatements = statements
        .filter((s) => s.textEn.trim() || s.imageUrl)
        .map((s, idx) => ({
          id: `s${idx + 1}`,
          label: `Statement ${idx + 1}`,
          textEn: s.textEn.trim(),
          textHi: categoryCode === 'UPSC' ? s.textSecondary.trim() || undefined : undefined,
          textGu: categoryCode === 'GPSC' ? s.textSecondary.trim() || undefined : undefined,
          imageUrl: s.imageUrl || undefined,
        }));
    } else if (isPairType) {
      finalStatements = pairRows
        .filter((row) => row.some((cell) => cell.trim()))
        .map((row, idx) => ({
          id: `p${idx + 1}`,
          label: `Pair ${idx + 1}`,
          textEn: row.join(' | '),
        }));
    }

    const payload: Omit<QuestionItem, 'id' | 'createdAt'> = {
      contestId: contestId || undefined,
      categoryCode,
      categoryType,
      subject: subject.trim() || 'General',
      subTopic: subTopic.trim() || 'General',
      format,
      questionType,
      imageUrl: isCsat ? imageUrl || undefined : undefined,
      titleEn: titleEn.trim(),
      titleHi: categoryCode === 'UPSC' ? titleSecondary.trim() || undefined : undefined,
      titleGu: categoryCode === 'GPSC' ? titleSecondary.trim() || undefined : undefined,
      lastQuestionEn: (isStatementType || isPairType) ? lastQuestionEn.trim() || undefined : undefined,
      lastQuestionHi:
        categoryCode === 'UPSC' && (isStatementType || isPairType)
          ? lastQuestionSecondary.trim() || undefined
          : undefined,
      lastQuestionGu:
        categoryCode === 'GPSC' && (isStatementType || isPairType)
          ? lastQuestionSecondary.trim() || undefined
          : undefined,
      statements: finalStatements,
      pairColumns: isPairType ? pairColumns : undefined,
      pairRows: isPairType ? pairRows : undefined,
      pairColumnsHi: isPairType && categoryCode === 'UPSC' ? pairColumnsSec : undefined,
      pairRowsHi: isPairType && categoryCode === 'UPSC' ? pairRowsSec : undefined,
      pairColumnsGu: isPairType && categoryCode === 'GPSC' ? pairColumnsSec : undefined,
      pairRowsGu: isPairType && categoryCode === 'GPSC' ? pairRowsSec : undefined,
      options: [
        {
          key: 'A',
          textEn: optAEn.trim(),
          textHi: categoryCode === 'UPSC' ? optASec.trim() || undefined : undefined,
          textGu: categoryCode === 'GPSC' ? optASec.trim() || undefined : undefined,
          imageUrl: isCsat ? optAImg || undefined : undefined,
        },
        {
          key: 'B',
          textEn: optBEn.trim(),
          textHi: categoryCode === 'UPSC' ? optBSec.trim() || undefined : undefined,
          textGu: categoryCode === 'GPSC' ? optBSec.trim() || undefined : undefined,
          imageUrl: isCsat ? optBImg || undefined : undefined,
        },
        {
          key: 'C',
          textEn: optCEn.trim(),
          textHi: categoryCode === 'UPSC' ? optCSec.trim() || undefined : undefined,
          textGu: categoryCode === 'GPSC' ? optCSec.trim() || undefined : undefined,
          imageUrl: isCsat ? optCImg || undefined : undefined,
        },
        {
          key: 'D',
          textEn: optDEn.trim(),
          textHi: categoryCode === 'UPSC' ? optDSec.trim() || undefined : undefined,
          textGu: categoryCode === 'GPSC' ? optDSec.trim() || undefined : undefined,
          imageUrl: isCsat ? optDImg || undefined : undefined,
        },
      ],
      correctOption,
      solutionEn: solutionEn.trim() || 'Refer to standard textbook notes.',
      solutionHi: categoryCode === 'UPSC' ? solutionSecondary.trim() || undefined : undefined,
      solutionGu: categoryCode === 'GPSC' ? solutionSecondary.trim() || undefined : undefined,
      solutionImageUrl: isCsat ? solutionImageUrl || undefined : undefined,
      marks: Number(marks) || 2,
      negativeMarks: negativeMarks === '' ? 0.66 : Number(negativeMarks),
    };

    if (editingId) {
      updateQuestion(editingId, payload);
      showToast('Question updated in MongoDB!', 'success');
    } else {
      addQuestion(payload);
      showToast('Question saved to MongoDB!', 'success');
    }

    setActiveContestId(payload.contestId || 'ALL');
    setView('list');
  };

  return (
    <div>
      {view !== 'contests' && (
        <div style={{ marginBottom: 10 }}>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowLeft size={14} />}
            onClick={() => setView(view === 'form' ? 'list' : 'contests')}
          >
            {view === 'form' ? 'Back to Questions' : 'Back to Contests'}
          </Button>
        </div>
      )}

      <PageHeader
        title="Question Bank & AI"
        subtitle={
          view === 'contests'
            ? 'Select a contest below to view, filter, or add questions'
            : 'Manage Normal / Statement / Pair / CSAT questions in English, Hindi & Gujarati'
        }
        breadcrumbs={[{ label: 'Admin' }, { label: 'Questions' }]}
        actions={
          view === 'list' ? (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button
                variant="secondary"
                leftIcon={<Sparkles size={15} />}
                onClick={() => setIsAiOpen(true)}
              >
                AI Quick Parse
              </Button>
              <Button leftIcon={<Plus size={16} />} onClick={() => openCreateForm()}>
                Create New Question
              </Button>
            </div>
          ) : undefined
        }
      />

      {/* VIEW 1: CONTEST CARDS WITH SEARCH & FILTER */}
      {view === 'contests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            className="card"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(220px, 1.6fr) 170px 190px',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <SearchInput
              value={contestSearch}
              onChange={setContestSearch}
              placeholder="Search contest by title or subject..."
            />

            <Select
              value={contestCatFilter}
              onChange={(e) => setContestCatFilter(e.target.value as 'ALL' | 'UPSC' | 'GPSC')}
              options={[
                { label: 'All Categories', value: 'ALL' },
                { label: 'UPSC', value: 'UPSC' },
                { label: 'GPSC', value: 'GPSC' },
              ]}
            />

            <Select
              value={contestTypeFilter}
              onChange={(e) => setContestTypeFilter(e.target.value)}
              options={[
                { label: 'All Contest Types', value: 'ALL' },
                { label: 'Mega Contest', value: 'mega' },
                { label: 'Head-to-Head (1v1)', value: 'head_to_head' },
                { label: 'Quad (4)', value: 'quad' },
                { label: 'Group (10)', value: 'group' },
                { label: 'On The Spot', value: 'on_the_spot' },
              ]}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 16,
            }}
          >
            {filteredContestCards.map((c) => {
              const assignedCount = questions.filter((q) => q.contestId === c.id).length;
              return (
                <div
                  key={c.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveContestId(c.id);
                    setSubTopicFilter('ALL');
                    setCatTypeFilter('ALL');
                    setSearch('');
                    setView('list');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setActiveContestId(c.id);
                      setView('list');
                    }
                  }}
                  className="card"
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    borderLeft: '4px solid var(--primary)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                      <Badge variant="primary">{c.categoryCode}</Badge>
                      <Badge variant="neutral">{c.type.replace(/_/g, ' ').toUpperCase()}</Badge>
                    </div>
                    <div
                      style={{
                        fontSize: 14.5,
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        lineHeight: 1.35,
                      }}
                    >
                      {c.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                      Questions Added
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 800, marginTop: 2, color: 'var(--primary)' }}>
                      {assignedCount} <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>/ {c.questionCount}</span>
                    </div>
                  </div>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: 'var(--primary-soft)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <BookOpen size={20} />
                  </div>
                </div>
              );
            })}

            {/* All Questions / General Bank Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setActiveContestId('ALL');
                setSubTopicFilter('ALL');
                setCatTypeFilter('ALL');
                setSearch('');
                setView('list');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setActiveContestId('ALL');
                  setView('list');
                }
              }}
              className="card"
              style={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                  ALL QUESTIONS BANK
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                  Total Questions
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, marginTop: 2 }}>{questions.length}</div>
              </div>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--bg-surface-alt)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <BookOpen size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: QUESTION LIST FOR CONTEST */}
      {view === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>
                  {activeContest ? activeContest.title : 'ALL QUESTIONS BANK'}
                </h2>
              </div>

              <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-secondary)' }}>
                Total Questions : {subjectQuestions.length}
                {activeContest ? ` / ${activeContest.questionCount}` : ''}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(240px, 1fr) 200px 180px',
                gap: 12,
                alignItems: 'center',
              }}
            >
              <div style={{ width: '100%' }}>
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Search questions, statements, subtopics..."
                />
              </div>

              <Select
                value={subTopicFilter}
                onChange={(e) => setSubTopicFilter(e.target.value)}
                options={[
                  { label: 'All Subtopics', value: 'ALL' },
                  ...availableSubTopics.map((st) => ({ label: st, value: st })),
                ]}
              />

              <Select
                value={catTypeFilter}
                onChange={(e) => setCatTypeFilter(e.target.value as 'ALL' | CategoryType)}
                options={[
                  { label: 'All Category Types', value: 'ALL' },
                  { label: 'Concept', value: 'concept' },
                  { label: 'Aptitude', value: 'aptitude' },
                  { label: 'Random', value: 'random' },
                ]}
              />
            </div>
          </div>

          {subjectQuestions.length === 0 ? (
            <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
              No questions found for this filter. Click <strong>Create New Question</strong> to add one.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {subjectQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 700, flex: 1, minWidth: 260 }}>
                      {idx + 1}. {q.titleEn}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      {q.contestId && (
                        <Badge variant="info">
                          {contests.find((c) => c.id === q.contestId)?.title || 'Contest'}
                        </Badge>
                      )}
                      <Badge variant="success">
                        {(q.categoryType || 'concept').charAt(0).toUpperCase() +
                          (q.categoryType || 'concept').slice(1)}
                      </Badge>
                      <Badge variant="warning">{q.correctOption}</Badge>
                      <button
                        type="button"
                        onClick={() => setPreviewQuestion(q)}
                        title="Preview Question"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: '1px solid var(--border-color)',
                          background: '#eff6ff',
                          color: '#1d4ed8',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(q.id)}
                        title="Delete Question"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: '1px solid var(--border-color)',
                          background: '#fef2f2',
                          color: '#dc2626',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditForm(q)}
                        title="Edit Question"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: '1px solid var(--border-color)',
                          background: '#ecfdf5',
                          color: '#059669',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Edit3 size={15} />
                      </button>
                    </div>
                  </div>

                  {q.statements.length > 0 && (
                    <div
                      style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: 'var(--bg-surface-alt)',
                        border: '1px solid var(--border-color)',
                        fontSize: 13,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {q.statements[0].textEn}
                      {q.statements.length > 1 && (
                        <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>
                          (+{q.statements.length - 1} more)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: ADD / EDIT QUESTION FORM */}
      {view === 'form' && (
        <form onSubmit={handleSave} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              paddingBottom: 14,
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>
              {editingId ? 'Edit Question' : 'Add Question'}
            </h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
              Customize question type, statements/pairs, options, answer, solution, and bilingual text.
            </p>
          </div>

          {/* Metadata Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 16,
            }}
          >
            <Select
              label="For Contest / Test"
              value={contestId}
              onChange={(e) => {
                const id = e.target.value;
                setContestId(id);
                const chosen = contests.find((c) => c.id === id);
                if (chosen) {
                  setCategoryCode(chosen.categoryCode);
                  if (
                    chosen.subjects.length === 1 &&
                    chosen.subjects[0] !== 'Full Mixed Subject'
                  ) {
                    setSubject(chosen.subjects[0]);
                  }
                }
              }}
              options={[
                { label: 'General / All Contests', value: '' },
                ...contests.map((c) => ({
                  label: `${c.title} (${c.categoryCode})`,
                  value: c.id,
                })),
              ]}
            />

            <div>
              <label style={labelStyle}>Subject</label>
              <input
                style={fieldStyle}
                list="spet-subjects-list"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
              <datalist id="spet-subjects-list">
                {subjectCards.map((s) => (
                  <option key={s.name} value={s.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label style={labelStyle}>Subtopic</label>
              <input
                style={fieldStyle}
                value={subTopic}
                onChange={(e) => setSubTopic(e.target.value)}
                placeholder="e.g. Fundamental Rights"
                required
              />
            </div>

            <Select
              label="Exam Category"
              value={categoryCode}
              onChange={(e) => setCategoryCode(e.target.value as 'UPSC' | 'GPSC')}
              options={[
                { label: 'UPSC (English / Hindi)', value: 'UPSC' },
                { label: 'GPSC (English / Gujarati)', value: 'GPSC' },
              ]}
            />

            <div>
              <label style={labelStyle}>Category Type</label>
              <div style={{ display: 'flex', gap: 14, paddingTop: 9, flexWrap: 'wrap' }}>
                {CATEGORY_TYPES.map((ct) => (
                  <label
                    key={ct.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="categoryType"
                      checked={categoryType === ct.id}
                      onChange={() => setCategoryType(ct.id)}
                    />
                    {ct.label}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Question Type + Marks */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
              padding: '12px 16px',
              borderRadius: 12,
              background: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Question Type:</div>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                {QUESTION_TYPES.map((qt) => (
                  <label
                    key={qt.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 13,
                      fontWeight: questionType === qt.id ? 700 : 500,
                      color: questionType === qt.id ? 'var(--primary)' : 'var(--text-primary)',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="questionType"
                      checked={questionType === qt.id}
                      onChange={() => setQuestionType(qt.id)}
                    />
                    {qt.label}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <div>
                <label style={labelStyle}>Marks (+)</label>
                <input
                  type="number"
                  step="0.5"
                  style={{ ...fieldStyle, width: 90 }}
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                />
              </div>
              <div>
                <label style={labelStyle}>Negative (-)</label>
                <input
                  type="number"
                  step="0.01"
                  style={{ ...fieldStyle, width: 90 }}
                  value={negativeMarks}
                  onChange={(e) => setNegativeMarks(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* English Question Section */}
          <div
            style={{
              padding: 20,
              borderRadius: 12,
              border: '1px solid #bfdbfe',
              borderLeft: '4px solid #1d4ed8',
              background: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: '#dbeafe',
                  color: '#1e3a8a',
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                ENGLISH
              </span>
              <h3 style={{ fontSize: 15.5, fontWeight: 800, margin: 0, color: '#0f172a' }}>
                English Question Section {isCsat ? '(CSAT)' : ''}
              </h3>
            </div>

            <div>
              <label style={labelStyle}>Write Question *</label>
              <input
                style={fieldStyle}
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Enter question (English)"
                required
              />
              {isCsat && (
                <div style={{ marginTop: 8 }}>
                  <ImageFolderUploader
                    defaultFolder="questions"
                    value={imageUrl}
                    label={imageUrl ? 'Question Image Uploaded ✓ (Replace)' : 'Question Image (Optional)'}
                    onUploaded={setImageUrl}
                  />
                </div>
              )}
            </div>

            {/* Statement Builder */}
            {isStatementType && (
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface-alt)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Statements</span>
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<Plus size={14} />}
                    onClick={() =>
                      setStatements((prev) => [
                        ...prev,
                        {
                          id: `s${prev.length + 1}`,
                          label: `Statement ${prev.length + 1}`,
                          textEn: '',
                          textSecondary: '',
                          imageUrl: '',
                        },
                      ])
                    }
                  >
                    Add Statement
                  </Button>
                </div>

                {statements.map((stmt, idx) => (
                  <div
                    key={stmt.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      padding: 10,
                      borderRadius: 8,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input
                        style={fieldStyle}
                        value={stmt.textEn}
                        onChange={(e) =>
                          setStatements((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, textEn: e.target.value } : item
                            )
                          )
                        }
                        placeholder={`Statement ${idx + 1}`}
                      />
                      {statements.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setStatements((prev) => prev.filter((_, i) => i !== idx))
                          }
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 8,
                            border: '1px solid var(--border-color)',
                            background: '#fef2f2',
                            color: '#dc2626',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Minus size={14} />
                        </button>
                      )}
                    </div>
                    {isCsat && (
                      <ImageFolderUploader
                        defaultFolder="questions"
                        value={stmt.imageUrl}
                        label={stmt.imageUrl ? `Statement ${idx + 1} Image ✓` : `Statement ${idx + 1} Image`}
                        onUploaded={(url) =>
                          setStatements((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, imageUrl: url } : item
                            )
                          )
                        }
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Pair Table Builder */}
            {isPairType && (
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface-alt)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Pair Table</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      leftIcon={<Plus size={14} />}
                      onClick={() => {
                        setPairColumns((prev) => [...prev, `Pair ${prev.length + 1}`]);
                        setPairRows((prev) => prev.map((r) => [...r, '']));
                      }}
                    >
                      Add Column
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      leftIcon={<Plus size={14} />}
                      onClick={() =>
                        setPairRows((prev) => [...prev, pairColumns.map(() => '')])
                      }
                    >
                      Add Row
                    </Button>
                  </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        {pairColumns.map((col, cIdx) => (
                          <th key={cIdx} style={{ padding: 6, textAlign: 'left' }}>
                            <input
                              style={fieldStyle}
                              value={col}
                              onChange={(e) =>
                                setPairColumns((prev) =>
                                  prev.map((c, i) => (i === cIdx ? e.target.value : c))
                                )
                              }
                            />
                          </th>
                        ))}
                        <th style={{ width: 50, textAlign: 'center', fontSize: 12 }}>Del</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pairRows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {pairColumns.map((_, cIdx) => (
                            <td key={cIdx} style={{ padding: 6 }}>
                              <input
                                style={fieldStyle}
                                value={row[cIdx] || ''}
                                placeholder={`Cell ${rIdx + 1}.${cIdx + 1}`}
                                onChange={(e) =>
                                  setPairRows((prev) =>
                                    prev.map((r, ri) =>
                                      ri === rIdx
                                        ? r.map((cell, ci) => (ci === cIdx ? e.target.value : cell))
                                        : r
                                    )
                                  )
                                }
                              />
                            </td>
                          ))}
                          <td style={{ textAlign: 'center' }}>
                            {pairRows.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPairRows((prev) => prev.filter((_, ri) => ri !== rIdx))
                                }
                                style={{
                                  width: 30,
                                  height: 30,
                                  borderRadius: 6,
                                  border: '1px solid var(--border-color)',
                                  background: '#fef2f2',
                                  color: '#dc2626',
                                  cursor: 'pointer',
                                }}
                              >
                                <Minus size={13} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Last Question */}
            {(isStatementType || isPairType) && (
              <div>
                <label style={labelStyle}>Last Question</label>
                <input
                  style={fieldStyle}
                  value={lastQuestionEn}
                  onChange={(e) => setLastQuestionEn(e.target.value)}
                  placeholder="e.g. Which of the statements given above is/are correct?"
                />
              </div>
            )}

            {/* Options A-D */}
            <div>
              <label style={labelStyle}>Options *</label>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 12,
                }}
              >
                {[
                  { key: 'A', val: optAEn, set: setOptAEn, img: optAImg, setImg: setOptAImg },
                  { key: 'B', val: optBEn, set: setOptBEn, img: optBImg, setImg: setOptBImg },
                  { key: 'C', val: optCEn, set: setOptCEn, img: optCImg, setImg: setOptCImg },
                  { key: 'D', val: optDEn, set: setOptDEn, img: optDImg, setImg: setOptDImg },
                ].map((opt) => (
                  <div key={opt.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>
                      Option - {opt.key}*
                    </span>
                    <input
                      style={fieldStyle}
                      value={opt.val}
                      onChange={(e) => opt.set(e.target.value)}
                      placeholder={`Option ${opt.key}`}
                      required
                    />
                    {isCsat && (
                      <ImageFolderUploader
                        defaultFolder="questions"
                        value={opt.img}
                        label={opt.img ? `Opt ${opt.key} Image ✓` : `Opt ${opt.key} Image`}
                        onUploaded={opt.setImg}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Answer Radio */}
            <div>
              <label style={labelStyle}>Answer *</label>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', paddingTop: 4 }}>
                {(['A', 'B', 'C', 'D'] as const).map((k) => (
                  <label
                    key={k}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 13.5,
                      fontWeight: correctOption === k ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={correctOption === k}
                      onChange={() => setCorrectOption(k)}
                    />
                    Option {k}
                  </label>
                ))}
              </div>
            </div>

            {/* Solution */}
            <div>
              <label style={labelStyle}>Solution (English)</label>
              <textarea
                style={{ ...fieldStyle, minHeight: 96, resize: 'vertical' }}
                rows={4}
                value={solutionEn}
                onChange={(e) => setSolutionEn(e.target.value)}
                placeholder="Enter solution (English)..."
              />
              {isCsat && (
                <div style={{ marginTop: 8 }}>
                  <ImageFolderUploader
                    defaultFolder="questions"
                    value={solutionImageUrl}
                    label={solutionImageUrl ? 'Solution Image ✓ (Replace)' : 'Solution Image (Optional)'}
                    onUploaded={setSolutionImageUrl}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Secondary Language Section (Hindi / Gujarati) */}
          <div
            style={{
              padding: 20,
              borderRadius: 12,
              border: '1px solid #fed7aa',
              borderLeft: '4px solid #ea580c',
              background: '#fffaf5',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: '#ffedd5',
                    color: '#9a3412',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {secondaryLangName.toUpperCase()}
                </span>
                <h3 style={{ fontSize: 15.5, fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  {secondaryLangName} Question Section {isCsat ? '(CSAT)' : ''}
                </h3>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={<Languages size={14} />}
                  onClick={handleAutoTranslate}
                >
                  Auto-Translate
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowSecondaryLang((s) => !s)}
                >
                  {showSecondaryLang ? 'Hide' : 'Show'}
                </Button>
              </div>
            </div>

            {showSecondaryLang && (
              <>
                <div>
                  <label style={labelStyle}>Write Question ({secondaryLangName})</label>
                  <input
                    style={fieldStyle}
                    value={titleSecondary}
                    onChange={(e) => setTitleSecondary(e.target.value)}
                    placeholder={`Enter question (${secondaryLangName})`}
                  />
                  {isCsat && (
                    <div style={{ marginTop: 8 }}>
                      <ImageFolderUploader
                        defaultFolder="questions"
                        value={imageUrl}
                        label={imageUrl ? 'Question Image Uploaded ✓ (Shared)' : 'Question Image (Optional)'}
                        onUploaded={setImageUrl}
                      />
                    </div>
                  )}
                </div>

                {isStatementType && (
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      border: '1px solid #fed7aa',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>
                        Statements ({secondaryLangName})
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        leftIcon={<Plus size={14} />}
                        onClick={() =>
                          setStatements((prev) => [
                            ...prev,
                            {
                              id: `s${prev.length + 1}`,
                              label: `Statement ${prev.length + 1}`,
                              textEn: '',
                              textSecondary: '',
                              imageUrl: '',
                            },
                          ])
                        }
                      >
                        Add Statement
                      </Button>
                    </div>
                    {statements.map((stmt, idx) => (
                      <div key={stmt.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <input
                          style={fieldStyle}
                          value={stmt.textSecondary}
                          onChange={(e) =>
                            setStatements((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, textSecondary: e.target.value } : item
                              )
                            )
                          }
                          placeholder={`Statement ${idx + 1} (${secondaryLangName})`}
                        />
                        {isCsat && (
                          <ImageFolderUploader
                            defaultFolder="questions"
                            value={stmt.imageUrl}
                            label={stmt.imageUrl ? `Statement ${idx + 1} Image ✓` : `Statement ${idx + 1} Image`}
                            onUploaded={(url) =>
                              setStatements((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, imageUrl: url } : item
                                )
                              )
                            }
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {isPairType && (
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      border: '1px solid #fed7aa',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>
                        Pair Table ({secondaryLangName})
                      </span>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          leftIcon={<Plus size={14} />}
                          onClick={() => {
                            setPairColumnsSec((prev) => [...prev, `Pair ${prev.length + 1}`]);
                            setPairRowsSec((prev) => prev.map((r) => [...r, '']));
                          }}
                        >
                          Add Column
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          leftIcon={<Plus size={14} />}
                          onClick={() =>
                            setPairRowsSec((prev) => [...prev, pairColumnsSec.map(() => '')])
                          }
                        >
                          Add Row
                        </Button>
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr>
                            {pairColumnsSec.map((col, cIdx) => (
                              <th key={cIdx} style={{ padding: 6, textAlign: 'left' }}>
                                <input
                                  style={fieldStyle}
                                  value={col}
                                  onChange={(e) =>
                                    setPairColumnsSec((prev) =>
                                      prev.map((c, i) => (i === cIdx ? e.target.value : c))
                                    )
                                  }
                                />
                              </th>
                            ))}
                            <th style={{ width: 50, textAlign: 'center', fontSize: 12 }}>Del</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pairRowsSec.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {pairColumnsSec.map((_, cIdx) => (
                                <td key={cIdx} style={{ padding: 6 }}>
                                  <input
                                    style={fieldStyle}
                                    value={row[cIdx] || ''}
                                    placeholder={`Cell ${rIdx + 1}.${cIdx + 1} (${secondaryLangName})`}
                                    onChange={(e) =>
                                      setPairRowsSec((prev) =>
                                        prev.map((r, ri) =>
                                          ri === rIdx
                                            ? r.map((cell, ci) =>
                                                ci === cIdx ? e.target.value : cell
                                              )
                                            : r
                                        )
                                      )
                                    }
                                  />
                                </td>
                              ))}
                              <td style={{ textAlign: 'center' }}>
                                {pairRowsSec.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPairRowsSec((prev) => prev.filter((_, ri) => ri !== rIdx))
                                    }
                                    style={{
                                      width: 30,
                                      height: 30,
                                      borderRadius: 6,
                                      border: '1px solid var(--border-color)',
                                      background: '#fef2f2',
                                      color: '#dc2626',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <Minus size={13} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {(isStatementType || isPairType) && (
                  <div>
                    <label style={labelStyle}>Last Question ({secondaryLangName})</label>
                    <input
                      style={fieldStyle}
                      value={lastQuestionSecondary}
                      onChange={(e) => setLastQuestionSecondary(e.target.value)}
                      placeholder={`Enter closing question (${secondaryLangName})`}
                    />
                  </div>
                )}

                <div>
                  <label style={labelStyle}>Options ({secondaryLangName})</label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: 12,
                    }}
                  >
                    {[
                      { key: 'A', val: optASec, set: setOptASec, setImg: setOptAImg, img: optAImg },
                      { key: 'B', val: optBSec, set: setOptBSec, setImg: setOptBImg, img: optBImg },
                      { key: 'C', val: optCSec, set: setOptCSec, setImg: setOptCImg, img: optCImg },
                      { key: 'D', val: optDSec, set: setOptDSec, setImg: setOptDImg, img: optDImg },
                    ].map((opt) => (
                      <div key={opt.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>
                          Option - {opt.key} ({secondaryLangName})
                        </span>
                        <input
                          style={fieldStyle}
                          value={opt.val}
                          onChange={(e) => opt.set(e.target.value)}
                          placeholder={`Option ${opt.key} (${secondaryLangName})`}
                        />
                        {isCsat && (
                          <ImageFolderUploader
                            defaultFolder="questions"
                            value={opt.img}
                            label={opt.img ? `Opt ${opt.key} Image ✓` : `Opt ${opt.key} Image`}
                            onUploaded={opt.setImg}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Answer</label>
                  <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', paddingTop: 4 }}>
                    {(['A', 'B', 'C', 'D'] as const).map((k) => (
                      <label
                        key={k}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: 13.5,
                          fontWeight: correctOption === k ? 700 : 500,
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="radio"
                          name="correctAnswerSecondary"
                          checked={correctOption === k}
                          onChange={() => setCorrectOption(k)}
                        />
                        Option {k}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Solution ({secondaryLangName})</label>
                  <textarea
                    style={{ ...fieldStyle, minHeight: 84, resize: 'vertical' }}
                    rows={3}
                    value={solutionSecondary}
                    onChange={(e) => setSolutionSecondary(e.target.value)}
                    placeholder={`Enter solution (${secondaryLangName})...`}
                  />
                  {isCsat && (
                    <div style={{ marginTop: 8 }}>
                      <ImageFolderUploader
                        defaultFolder="questions"
                        value={solutionImageUrl}
                        label={solutionImageUrl ? 'Solution Image ✓ (Shared)' : 'Solution Image (Optional)'}
                        onUploaded={setSolutionImageUrl}
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button type="button" variant="secondary" onClick={() => setView('list')}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? 'Update Question' : 'Save Question'}</Button>
          </div>
        </form>
      )}

      {/* Preview Modal */}
      <Modal
        isOpen={Boolean(previewQuestion)}
        onClose={() => setPreviewQuestion(null)}
        title="Question Preview"
        maxWidth={720}
      >
        {previewQuestion && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Badge variant="primary">{previewQuestion.categoryCode}</Badge>
              <Badge variant="info">{previewQuestion.subject}</Badge>
              <Badge variant="neutral">{previewQuestion.subTopic}</Badge>
              <Badge variant="success">Ans: {previewQuestion.correctOption}</Badge>
            </div>
            <div style={{ fontSize: 15.5, fontWeight: 700 }}>{previewQuestion.titleEn}</div>
            {previewQuestion.statements.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {previewQuestion.statements.map((st, i) => (
                  <div
                    key={st.id}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: 'var(--bg-surface-alt)',
                      fontSize: 13.5,
                    }}
                  >
                    <strong>{i + 1}.</strong> {st.textEn}
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {previewQuestion.options.map((o) => (
                <div
                  key={o.key}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    border:
                      o.key === previewQuestion.correctOption
                        ? '1.5px solid var(--success)'
                        : '1px solid var(--border-color)',
                    fontSize: 13,
                  }}
                >
                  <strong>{o.key}:</strong> {o.textEn}
                </div>
              ))}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              <strong>Solution:</strong> {previewQuestion.solutionEn}
            </div>
          </div>
        )}
      </Modal>

      {/* AI Quick Parse Modal */}
      <Modal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        title="AI Quick Parse Question"
        maxWidth={680}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <textarea
            style={{ ...fieldStyle, minHeight: 140, resize: 'vertical' }}
            rows={7}
            value={rawPaste}
            onChange={(e) => setRawPaste(e.target.value)}
            placeholder="Paste raw UPSC/GPSC question with statements and options A) B) C) D)..."
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="secondary" onClick={() => setIsAiOpen(false)}>
              Cancel
            </Button>
            <Button leftIcon={<Sparkles size={14} />} onClick={handleAiParse}>
              Parse & Open Form
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteQuestion(deleteId);
            showToast('Question deleted.', 'success');
          }
          setDeleteId(null);
        }}
        title="Delete Question"
        message="Are you sure you want to delete this question from the question bank?"
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
