import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Eye,
  Flame,
  Info,
  Languages,
  Lightbulb,
  ListX,
  Power,
  ShieldAlert,
  X,
} from 'lucide-react';
import apiClient from '@/common/api/apiClient';
import { mapBackendQuestion, useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import type { ConfidenceTagId, QuestionAttempt, QuestionItem } from '@/common/types/domain.types';
import { formatDuration } from '@/common/utils/common.utils';

function mapConfidenceToBackendQaType(tag: ConfidenceTagId | null | undefined): string {
  switch (tag) {
    case '100_sure':
      return '100%Sure';
    case 'logic_play':
      return 'logicPlay';
    case 'intuition':
      return 'intuitionHit';
    case 'blind_fire':
      return 'blindFire';
    case 'fear_driver_skip':
      return 'fearDriverSkip';
    case 'skip':
    default:
      return 'skip';
  }
}

const STRATEGY_BUTTONS: Array<{
  id: ConfidenceTagId;
  label: string;
  color: string;
  softBg: string;
  borderColor: string;
  icon: typeof CheckSquare;
  description: string;
  pillGradient: string;
}> = [
  {
    id: '100_sure',
    label: '100% Sure',
    color: '#1d4ed8',
    softBg: '#eff6ff',
    borderColor: '#93c5fd',
    icon: CheckCircle2,
    description:
      "Confident about your answer? Select this when you're absolutely certain it's correct!",
    pillGradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
  },
  {
    id: 'logic_play',
    label: 'Logic Play',
    color: '#b45309',
    softBg: '#fffbeb',
    borderColor: '#fcd34d',
    icon: Lightbulb,
    description:
      'Use elimination or aptitude techniques to solve the question! Click here to showcase your tactical skills!',
    pillGradient: 'linear-gradient(135deg, #e11d48 0%, #be123c 100%)',
  },
  {
    id: 'intuition',
    label: 'Intuition Hit',
    color: '#6d28d9',
    softBg: '#f5f3ff',
    borderColor: '#c4b5fd',
    icon: Eye,
    description:
      'Trusting your gut? Select this when you feel the answer is in your reach, even without full certainty!',
    pillGradient: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
  },
  {
    id: 'blind_fire',
    label: 'Blind Fire',
    color: '#dc2626',
    softBg: '#fef2f2',
    borderColor: '#fca5a5',
    icon: Flame,
    description: "Taking a wild guess? Choose this when you're answering without any clue!",
    pillGradient: 'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)',
  },
  {
    id: 'fear_driver_skip',
    label: 'Fear - Driver Skip',
    color: '#be185d',
    softBg: '#fdf2f8',
    borderColor: '#f9a8d4',
    icon: ShieldAlert,
    description:
      '"Want to attempt but afraid of taking the risk?" Using this helps you decide if skipping is safer — no mark deduction or gain.',
    pillGradient: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
  },
  {
    id: 'skip',
    label: 'Skip',
    color: '#475569',
    softBg: '#f8fafc',
    borderColor: '#cbd5e1',
    icon: ListX,
    description: '"Not feeling this one? Click to skip and move to the next question."',
    pillGradient: 'linear-gradient(135deg, #9333ea 0%, #7e22ce 100%)',
  },
];

export function ExamQuestionPage() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { contests, questions, submitExamResult } = useAppData();
  const { showToast } = useToast();

  const contest = contests.find((c) => c.id === contestId) ?? contests[0];
  const fallbackQuestions = questions.slice(
    0,
    Math.min(questions.length, contest?.questionCount ?? 5)
  );
  const [qaId, setQaId] = useState<string | null>(null);
  const [examQuestions, setExamQuestions] = useState<QuestionItem[]>(fallbackQuestions);

  const initialLangParam =
    searchParams.get('lang') ?? (location.state as { lang?: string } | null)?.lang;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [lang, setLang] = useState<'en' | 'secondary'>(
    initialLangParam === 'secondary' ? 'secondary' : 'en'
  );
  const [secondsLeft, setSecondsLeft] = useState((contest?.durationMinutes ?? 15) * 60);

  const [visitedIds, setVisitedIds] = useState<Record<string, boolean>>(() => {
    const firstId = fallbackQuestions[0]?.id;
    return firstId ? { [firstId]: true } : {};
  });
  const [markedIds, setMarkedIds] = useState<Record<string, boolean>>({});
  const [showInstructionsDrawer, setShowInstructionsDrawer] = useState(false);
  const [submitStep, setSubmitStep] = useState<'none' | 'review' | 'confirm'>('none');

  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>(() => {
    const initial: Record<string, QuestionAttempt> = {};
    fallbackQuestions.forEach((q) => {
      initial[q.id] = {
        questionId: q.id,
        selectedOption: null,
        statementMarks: {},
        eliminatedOptions: [],
        confidenceTag: null,
        timeSpentSeconds: 0,
      };
    });
    return initial;
  });

  useEffect(() => {
    if (!contest?.id || !/^[a-f0-9]{24}$/i.test(contest.id)) return;
    let active = true;

    apiClient
      .post('/qa/start', { contestId: contest.id })
      .then((res) => {
        if (!active) return;
        const data = res.data?.data;
        if (!data?.qaId || !Array.isArray(data.questions) || data.questions.length === 0) return;

        const mapped: QuestionItem[] = data.questions.map(mapBackendQuestion);
        const initAttempts: Record<string, QuestionAttempt> = {};
        mapped.forEach((q) => {
          initAttempts[q.id] = {
            questionId: q.id,
            selectedOption: null,
            statementMarks: {},
            eliminatedOptions: [],
            confidenceTag: null,
            timeSpentSeconds: 0,
          };
        });

        setQaId(data.qaId);
        setExamQuestions(mapped);
        setAttempts(initAttempts);
        setCurrentIdx(0);
        setVisitedIds(mapped[0] ? { [mapped[0].id]: true } : {});
        setSecondsLeft((data.contest?.durationMinutes ?? contest.durationMinutes ?? 15) * 60);
      })
      .catch((err: any) => {
        if (!active) return;
        if (err?.status === 400 && err?.message) {
          showToast(err.message, 'error');
          navigate('/student/my-contests');
        }
      });

    return () => {
      active = false;
    };
  }, [contest?.id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentQ = examQuestions[currentIdx];
  const currentAttempt = attempts[currentQ.id];
  const secondaryLangLabel = currentQ.categoryCode === 'GPSC' ? 'ગુજરાતી' : 'हिन्दी';
  const secondaryLangName = currentQ.categoryCode === 'GPSC' ? 'Gujarati' : 'Hindi';

  const isSkipTag = (tag: ConfidenceTagId | null | undefined) =>
    tag === 'skip' || tag === 'fear_driver_skip';

  const goToQuestion = (idx: number) => {
    const targetQ = examQuestions[idx];
    if (targetQ) {
      setVisitedIds((prev) => ({ ...prev, [targetQ.id]: true }));
    }
    setCurrentIdx(idx);
  };

  const toggleMarked = (qId: string) => {
    setMarkedIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const toggleStatementMark = (stmtId: string, mark: 'right' | 'wrong') => {
    setAttempts((prev) => {
      const att = prev[currentQ.id];
      const currentVal = att.statementMarks[stmtId];
      return {
        ...prev,
        [currentQ.id]: {
          ...att,
          confidenceTag: isSkipTag(att.confidenceTag) ? null : att.confidenceTag,
          statementMarks: {
            ...att.statementMarks,
            [stmtId]: currentVal === mark ? null : mark,
          },
        },
      };
    });
  };

  const toggleEliminateOption = (optKey: 'A' | 'B' | 'C' | 'D') => {
    setAttempts((prev) => {
      const att = prev[currentQ.id];
      const exists = att.eliminatedOptions.includes(optKey);
      let nextElims: ('A' | 'B' | 'C' | 'D')[];
      if (exists) {
        nextElims = att.eliminatedOptions.filter((k) => k !== optKey);
      } else if (att.eliminatedOptions.length < 2) {
        nextElims = [...att.eliminatedOptions, optKey];
      } else {
        nextElims = [att.eliminatedOptions[1], optKey];
      }
      return {
        ...prev,
        [currentQ.id]: {
          ...att,
          confidenceTag: !exists && isSkipTag(att.confidenceTag) ? null : att.confidenceTag,
          eliminatedOptions: nextElims,
          selectedOption: !exists && att.selectedOption === optKey ? null : att.selectedOption,
        },
      };
    });
  };

  const selectOption = (optKey: 'A' | 'B' | 'C' | 'D') => {
    setAttempts((prev) => {
      const att = prev[currentQ.id];
      const nextSelected = att.selectedOption === optKey ? null : optKey;
      const shouldClearSkip = nextSelected !== null && isSkipTag(att.confidenceTag);
      return {
        ...prev,
        [currentQ.id]: {
          ...att,
          selectedOption: nextSelected,
          confidenceTag: shouldClearSkip ? null : att.confidenceTag,
        },
      };
    });
  };

  const selectConfidence = (tag: ConfidenceTagId) => {
    setAttempts((prev) => {
      const att = prev[currentQ.id];
      const nextTag = att.confidenceTag === tag ? null : tag;
      const skipSelected = isSkipTag(nextTag);
      return {
        ...prev,
        [currentQ.id]: {
          ...att,
          confidenceTag: nextTag,
          selectedOption: skipSelected ? null : att.selectedOption,
          statementMarks: skipSelected ? {} : att.statementMarks,
          eliminatedOptions: skipSelected ? [] : att.eliminatedOptions,
        },
      };
    });
  };

  const validateCurrentQuestion = (): boolean => {
    if (!currentAttempt.confidenceTag) {
      showToast('Please select an Answer Strategy tag before proceeding.', 'warning');
      return false;
    }
    if (!isSkipTag(currentAttempt.confidenceTag) && !currentAttempt.selectedOption) {
      showToast('Please choose an answer option or select Skip.', 'warning');
      return false;
    }
    return true;
  };

  const handleSaveAndNext = () => {
    if (!validateCurrentQuestion()) return;
    if (currentIdx < examQuestions.length - 1) {
      goToQuestion(currentIdx + 1);
    } else {
      setSubmitStep('review');
    }
  };

  const handleFinalSubmit = async () => {
    const totalTimeSeconds = Math.max(0, (contest?.durationMinutes ?? 15) * 60 - secondsLeft);
    let correctCount = 0;
    let incorrectCount = 0;
    let skippedCount = 0;
    let score = 0;
    let maxScore = 0;

    examQuestions.forEach((q) => {
      maxScore += q.marks;
      const att = attempts[q.id];
      if (!att?.selectedOption) {
        skippedCount++;
      } else if (att.selectedOption === q.correctOption) {
        correctCount++;
        score += q.marks;
      } else {
        incorrectCount++;
        score -= q.negativeMarks;
      }
    });

    let resultId = `res-${Date.now()}`;
    if (qaId) {
      try {
        const payloadAnswers = examQuestions.map((q) => {
          const att = attempts[q.id];
          return {
            questionId: q.id,
            type: mapConfidenceToBackendQaType(att?.confidenceTag),
            answer: att?.selectedOption ?? null,
            eliminateOptionA: att?.eliminatedOptions.includes('A') ?? false,
            eliminateOptionB: att?.eliminatedOptions.includes('B') ?? false,
            eliminateOptionC: att?.eliminatedOptions.includes('C') ?? false,
            eliminateOptionD: att?.eliminatedOptions.includes('D') ?? false,
            statementMarks: att?.statementMarks ?? {},
            timeSpentSeconds: att?.timeSpentSeconds ?? 0,
          };
        });
        const res = await apiClient.post('/qa/submit', {
          qaId,
          answers: payloadAnswers,
          totalTimeSeconds,
        });
        const saved = res.data?.data;
        if (saved?._id) {
          resultId = String(saved._id);
          score = saved.totalPoints ?? score;
          maxScore = saved.maxPoints ?? maxScore;
          correctCount = saved.totalRightAnswer ?? correctCount;
          incorrectCount = saved.totalWrongAnswer ?? incorrectCount;
          skippedCount = saved.totalSkippedAnswer ?? skippedCount;
        }
      } catch {
        // Fallback to local evaluation if network fails
      }
    }

    const attempted = correctCount + incorrectCount;
    const accuracyPercent = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;

    submitExamResult({
      id: resultId,
      contestId: contest.id,
      contestTitle: contest.title,
      categoryCode: contest.categoryCode,
      isMixedSubject: contest.subjects.length > 1 || contest.subjects.includes('Full Mixed Subject'),
      submittedAt: new Date().toISOString(),
      totalQuestions: examQuestions.length,
      correctCount,
      incorrectCount,
      skippedCount,
      score: Number(score.toFixed(2)),
      maxScore,
      accuracyPercent,
      rank: Math.max(1, Math.floor(Math.random() * 25) + 1),
      totalParticipants: Math.max(contest.currentParticipants, 50),
      totalTimeSeconds,
      attempts,
      questions: examQuestions,
    });

    showToast('Exam submitted! Select your test in Past Tests to view detailed reports.', 'success');
    navigate('/student/my-contests?tab=past');
  };

  const stats = useMemo(() => {
    let answered = 0;
    let skipped = 0;
    let marked = 0;
    let notSeen = 0;
    let unansweredVisited = 0;

    examQuestions.forEach((q) => {
      const att = attempts[q.id];
      const isAnswered = Boolean(att?.selectedOption);
      const isSkipped = isSkipTag(att?.confidenceTag);
      const isVisited = Boolean(visitedIds[q.id]);
      if (markedIds[q.id]) marked++;
      if (isAnswered) {
        answered++;
      } else if (isSkipped) {
        skipped++;
      } else if (!isVisited) {
        notSeen++;
      } else {
        unansweredVisited++;
      }
    });

    const remaining = examQuestions.length - answered;
    const progressPct =
      examQuestions.length > 0 ? Math.round((answered / examQuestions.length) * 100) : 0;

    return { answered, skipped, marked, notSeen, unansweredVisited, remaining, progressPct };
  }, [attempts, examQuestions, markedIds, visitedIds]);

  const titleText =
    lang === 'secondary'
      ? currentQ.categoryCode === 'GPSC'
        ? currentQ.titleGu || currentQ.titleEn
        : currentQ.titleHi || currentQ.titleEn
      : currentQ.titleEn;

  const isCurrentMarked = Boolean(markedIds[currentQ.id]);

  return (
    <div style={{ maxWidth: 1320, margin: '0 auto', paddingBottom: 24 }}>
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 4,
              height: 20,
              borderRadius: 4,
              background: 'var(--primary)',
              display: 'inline-block',
            }}
          />
          <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            {contest?.title}
          </h1>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 999,
            background: secondsLeft < 120 ? 'var(--danger-soft)' : 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            color: secondsLeft < 120 ? 'var(--danger)' : 'var(--text-primary)',
            fontWeight: 700,
            fontSize: 14,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <Clock size={15} /> {formatDuration(secondsLeft)}
        </div>
      </div>

      {/* Notice Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 14px',
          borderRadius: 10,
          background: '#fefce8',
          border: '1px solid #fde68a',
          color: '#854d0e',
          fontSize: 12.5,
          marginBottom: 16,
        }}
      >
        <AlertTriangle size={15} style={{ flexShrink: 0, color: '#ca8a04' }} />
        <span>
          <strong>Notice:</strong> Do not exit the test otherwise your test will end. Press the{' '}
          <strong>End Test</strong> button to lock your test.
        </span>
      </div>

      {/* Main 2-Column Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 310px',
          gap: 18,
          alignItems: 'start',
        }}
      >
        {/* Left: Question Card */}
        <div
          className="card"
          style={{
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {/* Question Meta Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              paddingBottom: 14,
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  background: 'var(--primary-soft)',
                  color: 'var(--primary)',
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                Question : {currentIdx + 1}
              </span>
              <span
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  background: '#dcfce7',
                  color: '#15803d',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                +{currentQ.marks}
              </span>
              <span
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  background: '#fee2e2',
                  color: '#b91c1c',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                -{currentQ.negativeMarks}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => setLang((l) => (l === 'en' ? 'secondary' : 'en'))}
                title={`Switch to ${lang === 'en' ? secondaryLangName : 'English'}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Languages size={14} style={{ color: 'var(--primary)' }} />
                <span>{lang === 'en' ? 'English' : secondaryLangLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleMarked(currentQ.id)}
                title={isCurrentMarked ? 'Remove Mark for Review' : 'Mark for Review'}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  border: `1px solid ${isCurrentMarked ? '#f59e0b' : 'var(--border-color)'}`,
                  background: isCurrentMarked ? '#fffbeb' : 'var(--bg-surface)',
                  color: isCurrentMarked ? '#d97706' : 'var(--text-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Bookmark size={15} fill={isCurrentMarked ? '#f59e0b' : 'none'} />
              </button>
            </div>
          </div>

          {/* Question Title */}
          <div>
            <div
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: 'var(--primary)',
                marginBottom: 6,
              }}
            >
              {contest?.title} • {currentQ.subject}
            </div>
            <h2
              style={{
                fontSize: 17.5,
                fontWeight: 700,
                lineHeight: 1.5,
                margin: 0,
                color: 'var(--text-primary)',
              }}
            >
              {titleText}
            </h2>
          </div>

          {/* Statements */}
          {currentQ.statements.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {currentQ.statements.map((stmt, idx) => {
                const mark = currentAttempt.statementMarks[stmt.id] ?? null;
                const stmtText =
                  lang === 'secondary'
                    ? currentQ.categoryCode === 'GPSC'
                      ? stmt.textGu || stmt.textEn
                      : stmt.textHi || stmt.textEn
                    : stmt.textEn;

                const rowBorder =
                  mark === 'right'
                    ? '#16a34a'
                    : mark === 'wrong'
                    ? '#ef4444'
                    : 'var(--border-color)';

                const badgeBg =
                  mark === 'right'
                    ? '#16a34a'
                    : mark === 'wrong'
                    ? '#ef4444'
                    : 'var(--bg-hover)';

                const badgeColor = mark ? '#ffffff' : 'var(--text-secondary)';

                return (
                  <div
                    key={stmt.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 14,
                      padding: '12px 16px',
                      borderRadius: 12,
                      background: 'var(--bg-surface)',
                      border: `1.5px solid ${rowBorder}`,
                      transition: 'border-color 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                      <span
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: badgeBg,
                          color: badgeColor,
                          fontSize: 12,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {idx + 1}
                      </span>
                      <span style={{ fontSize: 14, lineHeight: 1.45, color: 'var(--text-primary)' }}>
                        <strong style={{ marginRight: 4 }}>{stmt.label}:</strong>
                        {stmtText}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => toggleStatementMark(stmt.id, 'right')}
                        title="Mark statement Right"
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          border: `1.5px solid ${mark === 'right' ? '#16a34a' : 'var(--border-color)'}`,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: mark === 'right' ? '#16a34a' : 'var(--bg-surface)',
                          color: mark === 'right' ? '#ffffff' : 'var(--text-muted)',
                        }}
                      >
                        <Check size={14} strokeWidth={2.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatementMark(stmt.id, 'wrong')}
                        title="Mark statement Wrong"
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          border: `1.5px solid ${mark === 'wrong' ? '#ef4444' : 'var(--border-color)'}`,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: mark === 'wrong' ? '#ef4444' : 'var(--bg-surface)',
                          color: mark === 'wrong' ? '#ffffff' : 'var(--text-muted)',
                        }}
                      >
                        <X size={14} strokeWidth={2.75} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Choose your answer (2x2 Grid) */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                Choose your answer
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>One best answer</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 10,
              }}
            >
              {currentQ.options.map((opt) => {
                const isSelected = currentAttempt.selectedOption === opt.key;
                const isStriked = currentAttempt.eliminatedOptions.includes(opt.key);
                const optText =
                  lang === 'secondary'
                    ? currentQ.categoryCode === 'GPSC'
                      ? opt.textGu || opt.textEn
                      : opt.textHi || opt.textEn
                    : opt.textEn;

                return (
                  <div
                    key={opt.key}
                    onClick={() => !isStriked && selectOption(opt.key)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '11px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${
                        isSelected
                          ? 'var(--primary)'
                          : isStriked
                          ? '#fca5a5'
                          : 'var(--border-color)'
                      }`,
                      background: isSelected
                        ? 'var(--primary-soft)'
                        : isStriked
                        ? '#fff5f5'
                        : 'var(--bg-surface)',
                      cursor: isStriked ? 'default' : 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: isSelected ? 'var(--primary)' : 'var(--bg-hover)',
                        color: isSelected ? '#ffffff' : 'var(--text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 12.5,
                        flexShrink: 0,
                      }}
                    >
                      {opt.key}
                    </span>
                    <span
                      className={isStriked ? 'option-striked' : undefined}
                      style={{
                        flex: 1,
                        fontSize: 13.5,
                        fontWeight: isSelected ? 600 : 500,
                        color: isStriked ? '#ef4444' : 'var(--text-primary)',
                      }}
                    >
                      {optText}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleEliminateOption(opt.key);
                      }}
                      title={isStriked ? 'Restore option' : 'Eliminate option'}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        border: '1px solid var(--border-color)',
                        background: isStriked ? '#ef4444' : 'var(--bg-surface-alt)',
                        color: isStriked ? '#ffffff' : 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Answer strategy (3x2 Grid) */}
          <div style={{ paddingTop: 6 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                Answer strategy <span style={{ color: 'var(--danger)' }}>*</span>
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                How confident were you?
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 10,
              }}
            >
              {STRATEGY_BUTTONS.map((btn) => {
                const Icon = btn.icon;
                const active = currentAttempt.confidenceTag === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => selectConfidence(btn.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      padding: '9px 12px',
                      borderRadius: 10,
                      border: `1.5px solid ${active ? btn.color : btn.borderColor}`,
                      background: active ? btn.color : btn.softBg,
                      color: active ? '#ffffff' : btn.color,
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Icon size={14} />
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Navigation */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 10,
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => goToQuestion(currentIdx - 1)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                borderRadius: 10,
                border: '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                color: currentIdx === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: currentIdx === 0 ? 'not-allowed' : 'pointer',
                opacity: currentIdx === 0 ? 0.55 : 1,
              }}
            >
              <ArrowLeft size={14} /> PREVIOUS
            </button>

            <button
              type="button"
              onClick={handleSaveAndNext}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '10px 20px',
                borderRadius: 10,
                border: 'none',
                background: 'linear-gradient(135deg, #1d4ed8 0%, #b45309 100%)',
                color: '#ffffff',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(29, 78, 216, 0.24)',
              }}
            >
              {currentIdx < examQuestions.length - 1 ? 'SAVE & NEXT' : 'SAVE & REVIEW'}{' '}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Right: Question Palette */}
        <div
          className="card"
          style={{
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            position: 'sticky',
            top: 16,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
              }}
            >
              MOCK TEST
            </div>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, margin: '2px 0 0' }}>Question Palette</h3>
          </div>

          {/* 4-Card Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            <div
              style={{
                padding: '8px 4px',
                borderRadius: 8,
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 800, color: '#1d4ed8' }}>
                {stats.answered}
              </div>
              <div style={{ fontSize: 10, fontWeight: 600, color: '#475569' }}>Answered</div>
            </div>
            <div
              style={{
                padding: '8px 4px',
                borderRadius: 8,
                background: '#fffbeb',
                border: '1px solid #fde68a',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 800, color: '#d97706' }}>{stats.marked}</div>
              <div style={{ fontSize: 10, fontWeight: 600, color: '#475569' }}>Marked</div>
            </div>
            <div
              style={{
                padding: '8px 4px',
                borderRadius: 8,
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 800, color: '#475569' }}>
                {stats.skipped}
              </div>
              <div style={{ fontSize: 10, fontWeight: 600, color: '#475569' }}>Skipped</div>
            </div>
            <div
              style={{
                padding: '8px 4px',
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 800, color: '#64748b' }}>
                {stats.notSeen}
              </div>
              <div style={{ fontSize: 10, fontWeight: 600, color: '#64748b' }}>Not seen</div>
            </div>
          </div>

          {/* 5-Column Question Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 8,
              maxHeight: 260,
              overflowY: 'auto',
              paddingRight: 2,
            }}
          >
            {examQuestions.map((q, idx) => {
              const att = attempts[q.id];
              const isAnswered = Boolean(att?.selectedOption);
              const isSkipped = isSkipTag(att?.confidenceTag);
              const isCurrent = idx === currentIdx;
              const isMarked = Boolean(markedIds[q.id]);

              let bg = '#ffffff';
              let color = '#334155';
              let border = '1px dashed #cbd5e1';

              if (isAnswered) {
                bg = '#1d4ed8';
                color = '#ffffff';
                border = '1.5px solid #1d4ed8';
              } else if (isSkipped) {
                bg =
                  'repeating-linear-gradient(135deg, #cbd5e1, #cbd5e1 4px, #94a3b8 4px, #94a3b8 8px)';
                color = '#0f172a';
                border = '1.5px solid #94a3b8';
              } else if (isMarked) {
                bg = '#fffbeb';
                color = '#b45309';
                border = '1.5px solid #f59e0b';
              }

              if (isCurrent) {
                border = '2px solid #1d4ed8';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goToQuestion(idx)}
                  style={{
                    position: 'relative',
                    height: 38,
                    borderRadius: 8,
                    border,
                    background: bg,
                    color,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: isCurrent ? '0 0 0 2px rgba(29, 78, 216, 0.2)' : 'none',
                  }}
                >
                  {idx + 1}
                  {isAnswered && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        background: '#16a34a',
                        border: '1.5px solid #ffffff',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Progress */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--text-muted)',
                marginBottom: 6,
              }}
            >
              <span>PROGRESS</span>
              <span>
                {String(stats.answered).padStart(2, '0')} /{' '}
                {String(examQuestions.length).padStart(2, '0')}
              </span>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 999,
                background: '#e2e8f0',
                overflow: 'hidden',
                marginBottom: 6,
              }}
            >
              <div
                style={{
                  width: `${stats.progressPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #1d4ed8, #d97706)',
                }}
              />
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {stats.remaining} questions remaining
            </div>
          </div>

          {/* Drawer Triggers */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              onClick={() => setShowInstructionsDrawer(true)}
              style={{
                width: '100%',
                padding: '9px 14px',
                borderRadius: 10,
                border: '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                fontSize: 13,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                cursor: 'pointer',
              }}
            >
              <Info size={15} /> Instructions
            </button>

            <button
              type="button"
              onClick={() => setSubmitStep('review')}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: '1.5px solid #ef4444',
                background: '#ffffff',
                color: '#dc2626',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              END TEST
            </button>
          </div>
        </div>
      </div>

      {/* Slide-Over: Exam Instructions Drawer */}
      {showInstructionsDrawer && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            zIndex: 60,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          onClick={() => setShowInstructionsDrawer(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 480,
              height: '100%',
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '-12px 0 32px rgba(15, 23, 42, 0.16)',
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <button
                type="button"
                onClick={() => setShowInstructionsDrawer(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: '#64748b',
                  display: 'flex',
                }}
              >
                <X size={18} />
              </button>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                  Exam Instructions
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Guidelines &amp; Button Actions</div>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              {/* 1 */}
              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>
                  1. Practice Actively: Label Each Statement True Or False
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                  Click the check (✓) if a statement is True or cross (✗) if False.
                </div>
              </div>

              {/* 2 */}
              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>
                  2. Improve Accuracy: Option Elimination (50-50 / 33-33)
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  Click the × icon on up to 2 options to cross them out while narrowing your choice.
                </div>
              </div>

              {/* 3 */}
              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>
                  3. Button Actions Explained
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {STRATEGY_BUTTONS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        style={{
                          padding: 10,
                          borderRadius: 10,
                          border: '1px solid #e2e8f0',
                          background: '#f8fafc',
                        }}
                      >
                        <div
                          style={{
                            padding: '6px 10px',
                            borderRadius: 8,
                            background: item.pillGradient,
                            color: '#ffffff',
                            fontSize: 11.5,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 5,
                            marginBottom: 6,
                          }}
                        >
                          <Icon size={12} /> {item.label}
                        </div>
                        <div style={{ fontSize: 11, color: '#475569', lineHeight: 1.4 }}>
                          {item.description}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4 */}
              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 6 }}>
                  4. &quot;2X The Stakes, 2X The Thrill!&quot;
                </div>
                <div
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: '#fefce8',
                    fontSize: 12,
                    color: '#713f12',
                  }}
                >
                  Answer correctly: Earn double positive marks. Answer wrong: Lose double negative
                  penalty.
                </div>
              </div>

              {/* 5 */}
              <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 6 }}>
                  5. Change Language Anytime
                </div>
                <div style={{ fontSize: 12, color: '#475569' }}>
                  Toggle between <strong>English</strong> and <strong>{secondaryLangName}</strong>{' '}
                  anytime using the language button in the top bar.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over: 2-Step Submission Drawer */}
      {submitStep !== 'none' && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            zIndex: 70,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          onClick={() => setSubmitStep('none')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 420,
              height: '100%',
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '-12px 0 32px rgba(15, 23, 42, 0.16)',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <button
                type="button"
                onClick={() => setSubmitStep('none')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: '#64748b',
                  display: 'flex',
                }}
              >
                <X size={18} />
              </button>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: '#475569',
                }}
              >
                TEST SUBMISSION
              </span>
            </div>

            {submitStep === 'review' ? (
              <>
                <div
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '28px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                  }}
                >
                  <div style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        background: '#fff7ed',
                        color: '#d97706',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <AlertCircle size={22} />
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        color: '#64748b',
                      }}
                    >
                      SUBMISSION REVIEW
                    </div>
                    <h3 style={{ fontSize: 20, fontWeight: 800, margin: '4px 0 6px', color: '#0f172a' }}>
                      Want to End the Test?
                    </h3>
                    <p style={{ fontSize: 12.5, color: '#64748b', margin: 0 }}>
                      No changes will be allowed after submission. Take a moment to review your test
                      progress.
                    </p>
                  </div>

                  {/* Progress Card */}
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b' }}>
                          TEST PROGRESS
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>
                          {stats.answered} of {examQuestions.length} answered
                        </div>
                      </div>
                      <span
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: '50%',
                          border: '3px solid #1d4ed8',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11.5,
                          fontWeight: 800,
                          color: '#1d4ed8',
                        }}
                      >
                        {stats.progressPct}%
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div style={{ padding: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: 11, color: '#1d4ed8', fontWeight: 600 }}>
                          Total Questions
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                          {examQuestions.length}
                        </div>
                      </div>
                      <div style={{ padding: 12, borderRadius: 10, border: '1px solid #bbf7d0' }}>
                        <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>
                          Answered
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                          {stats.answered}
                        </div>
                      </div>
                      <div style={{ padding: 12, borderRadius: 10, border: '1px solid #fecaca' }}>
                        <div style={{ fontSize: 11, color: '#dc2626', fontWeight: 600 }}>
                          Unanswered
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                          {stats.unansweredVisited}
                        </div>
                      </div>
                      <div style={{ padding: 12, borderRadius: 10, border: '1px solid #cbd5e1' }}>
                        <div style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>
                          Not Visited
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                          {stats.notSeen}
                        </div>
                      </div>
                      <div style={{ padding: 12, borderRadius: 10, border: '1px solid #fed7aa' }}>
                        <div style={{ fontSize: 11, color: '#ea580c', fontWeight: 600 }}>Skip</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                          {stats.skipped}
                        </div>
                      </div>
                      <div style={{ padding: 12, borderRadius: 10, border: '1px solid #fde68a' }}>
                        <div style={{ fontSize: 11, color: '#d97706', fontWeight: 600 }}>
                          Marked
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                          {stats.marked}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '14px 20px',
                    borderTop: '1px solid #e2e8f0',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSubmitStep('none')}
                    style={{
                      padding: '11px 14px',
                      borderRadius: 10,
                      border: '1px solid #1e3a8a',
                      background: '#ffffff',
                      color: '#1e3a8a',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ← RESUME
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitStep('confirm')}
                    style={{
                      padding: '11px 14px',
                      borderRadius: 10,
                      border: 'none',
                      background: '#dc2626',
                      color: '#ffffff',
                      fontSize: 13,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      cursor: 'pointer',
                    }}
                  >
                    <Power size={14} /> END TEST
                  </button>
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    flex: 1,
                    padding: '36px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                  }}
                >
                  <div style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        background: '#fef2f2',
                        color: '#dc2626',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 12,
                      }}
                    >
                      <AlertCircle size={24} />
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        color: '#dc2626',
                      }}
                    >
                      FINAL CONFIRMATION
                    </div>
                    <h3 style={{ fontSize: 21, fontWeight: 800, margin: '6px 0', color: '#0f172a' }}>
                      Are you absolutely sure?
                    </h3>
                    <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>
                      Once submitted, you cannot modify your answers.
                    </p>
                  </div>

                  <div
                    style={{
                      padding: 16,
                      borderRadius: 12,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                      Your test will be locked
                    </div>
                    <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.5 }}>
                      Answered: <strong>{stats.answered}</strong> of{' '}
                      <strong>{examQuestions.length}</strong> questions. Review your progress before
                      making this final decision.
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '14px 20px',
                    borderTop: '1px solid #e2e8f0',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSubmitStep('review')}
                    style={{
                      padding: '11px 14px',
                      borderRadius: 10,
                      border: '1px solid #1e3a8a',
                      background: '#ffffff',
                      color: '#1e3a8a',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    GO BACK
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    style={{
                      padding: '11px 14px',
                      borderRadius: 10,
                      border: 'none',
                      background: '#dc2626',
                      color: '#ffffff',
                      fontSize: 13,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      cursor: 'pointer',
                    }}
                  >
                    <Power size={14} /> END TEST
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
