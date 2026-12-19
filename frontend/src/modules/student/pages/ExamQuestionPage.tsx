import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Clock, Languages, Send, X } from 'lucide-react';
import { Button } from '@/common/components/Button';
import { Badge } from '@/common/components/Badge';
import { ConfirmDialog } from '@/common/components/ConfirmDialog';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import { CONFIDENCE_TAGS } from '@/common/constants/app.constants';
import type { ConfidenceTagId, QuestionAttempt } from '@/common/types/domain.types';
import { formatDuration } from '@/common/utils/common.utils';

export function ExamQuestionPage() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const { contests, questions, submitExamResult } = useAppData();
  const { showToast } = useToast();

  const contest = contests.find((c) => c.id === contestId) ?? contests[0];
  const examQuestions = questions.slice(0, Math.min(questions.length, contest?.questionCount ?? 5));

  const [currentIdx, setCurrentIdx] = useState(0);
  const [lang, setLang] = useState<'en' | 'secondary'>('en');
  const [secondsLeft, setSecondsLeft] = useState((contest?.durationMinutes ?? 15) * 60);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>(() => {
    const initial: Record<string, QuestionAttempt> = {};
    examQuestions.forEach((q) => {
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
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentQ = examQuestions[currentIdx];
  const currentAttempt = attempts[currentQ.id];

  const secondaryLangLabel = currentQ.categoryCode === 'GPSC' ? 'ગુજરાતી' : 'हिन्दी';

  const toggleStatementMark = (stmtId: string, mark: 'right' | 'wrong') => {
    setAttempts((prev) => {
      const att = prev[currentQ.id];
      const currentVal = att.statementMarks[stmtId];
      return {
        ...prev,
        [currentQ.id]: {
          ...att,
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
        // BEF rule: max 2 eliminated options; replace the oldest eliminated option
        nextElims = [att.eliminatedOptions[1], optKey];
      }
      return {
        ...prev,
        [currentQ.id]: {
          ...att,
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
      const shouldClearSkip =
        nextSelected !== null &&
        (att.confidenceTag === 'skip' || att.confidenceTag === 'fear_driver_skip');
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
      const isSkipMode = nextTag === 'skip' || nextTag === 'fear_driver_skip';
      return {
        ...prev,
        [currentQ.id]: {
          ...att,
          confidenceTag: nextTag,
          selectedOption: isSkipMode ? null : att.selectedOption,
        },
      };
    });
  };

  const handleNextQuestion = () => {
    const isSkipMode =
      currentAttempt.confidenceTag === 'skip' ||
      currentAttempt.confidenceTag === 'fear_driver_skip';
    if (!isSkipMode) {
      if (!currentAttempt.selectedOption) {
        showToast('Please choose any one option', 'warning');
        return;
      }
      if (!currentAttempt.confidenceTag) {
        showToast('Please select strategy', 'warning');
        return;
      }
    }
    if (currentIdx < examQuestions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      setCurrentIdx(0);
    }
  };

  const handleFinalSubmit = () => {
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

    const attempted = correctCount + incorrectCount;
    const accuracyPercent = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;

    submitExamResult({
      id: `res-${Date.now()}`,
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
      totalTimeSeconds: (contest.durationMinutes * 60) - secondsLeft,
      attempts,
      questions: examQuestions,
    });

    showToast('Exam submitted! Generating your performance reports...', 'success');
    navigate('/student/reports/overview');
  };

  const titleText =
    lang === 'secondary'
      ? currentQ.categoryCode === 'GPSC'
        ? currentQ.titleGu || currentQ.titleEn
        : currentQ.titleHi || currentQ.titleEn
      : currentQ.titleEn;

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto' }}>
      <div
        className="card"
        style={{
          marginBottom: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Badge variant="primary">
            Question {currentIdx + 1} / {examQuestions.length}
          </Badge>
          <Badge variant="info">{currentQ.subject}</Badge>
          <Badge variant="neutral">{currentQ.subTopic}</Badge>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Languages size={14} />}
            onClick={() => setLang((l) => (l === 'en' ? 'secondary' : 'en'))}
          >
            {lang === 'en' ? `Switch to ${secondaryLangLabel}` : 'Switch to English'}
          </Button>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 8,
              background: secondsLeft < 120 ? 'var(--danger-soft)' : 'var(--primary-soft)',
              color: secondsLeft < 120 ? 'var(--danger)' : 'var(--primary)',
              fontWeight: 700,
            }}
          >
            <Clock size={15} /> {formatDuration(secondsLeft)}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 260px', gap: 18 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.55 }}>{titleText}</h2>

          {currentQ.statements.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {currentQ.statements.map((stmt) => {
                const mark = currentAttempt.statementMarks[stmt.id] ?? null;
                const stmtText =
                  lang === 'secondary'
                    ? currentQ.categoryCode === 'GPSC'
                      ? stmt.textGu || stmt.textEn
                      : stmt.textHi || stmt.textEn
                    : stmt.textEn;

                return (
                  <div
                    key={stmt.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: 'var(--bg-surface-alt)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ fontSize: 14 }}>
                      <strong>{stmt.label}:</strong> {stmtText}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => toggleStatementMark(stmt.id, 'right')}
                        title="Mark statement Right"
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          border: '1px solid var(--border-color)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: mark === 'right' ? 'var(--success)' : 'var(--bg-surface)',
                          color: mark === 'right' ? '#fff' : 'var(--success)',
                          opacity: mark === 'wrong' ? 0.35 : 1,
                        }}
                      >
                        <Check size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatementMark(stmt.id, 'wrong')}
                        title="Mark statement Wrong"
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          border: '1px solid var(--border-color)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: mark === 'wrong' ? 'var(--danger)' : 'var(--bg-surface)',
                          color: mark === 'wrong' ? '#fff' : 'var(--danger)',
                          opacity: mark === 'right' ? 0.35 : 1,
                        }}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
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
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 10,
                    border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
                    background: isSelected ? 'var(--primary-soft)' : 'var(--bg-surface)',
                    cursor: 'pointer',
                  }}
                  onClick={() => !isStriked && selectOption(opt.key)}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: isSelected ? 'var(--primary)' : 'var(--bg-hover)',
                      color: isSelected ? '#fff' : 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {opt.key}
                  </span>
                  <span
                    className={isStriked ? 'option-striked' : undefined}
                    style={{ flex: 1, fontSize: 14, fontWeight: isSelected ? 600 : 400 }}
                  >
                    {optText}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleEliminateOption(opt.key);
                    }}
                    title="Strike out / Eliminate option"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      border: '1px solid var(--border-color)',
                      background: isStriked ? 'var(--danger-soft)' : 'var(--bg-surface-alt)',
                      color: isStriked ? 'var(--danger)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>

          <div
            style={{
              paddingTop: 14,
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
              Confidence Tag (Used in Report Analytics):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CONFIDENCE_TAGS.map((tag) => {
                const active = currentAttempt.confidenceTag === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => selectConfidence(tag.id)}
                    className={active ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                    style={
                      active
                        ? { background: tag.color, borderColor: tag.color }
                        : undefined
                    }
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10 }}>
            <Button
              variant="secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
            >
              Previous
            </Button>
            {currentIdx < examQuestions.length - 1 ? (
              <Button onClick={handleNextQuestion}>Save & Next</Button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="secondary" onClick={handleNextQuestion}>Save & Loop to Q1</Button>
                <Button variant="primary" onClick={() => setConfirmSubmit(true)} leftIcon={<Send size={15} />}>
                  Submit Exam
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Question Palette</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 16 }}>
            {examQuestions.map((q, idx) => {
              const answered = Boolean(attempts[q.id]?.selectedOption);
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  style={{
                    height: 36,
                    borderRadius: 8,
                    border: isCurrent ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                    background: answered ? 'var(--success)' : 'var(--bg-surface-alt)',
                    color: answered ? '#fff' : 'var(--text-primary)',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <Button
            variant="primary"
            style={{ width: '100%' }}
            onClick={() => setConfirmSubmit(true)}
            leftIcon={<Send size={15} />}
          >
            Finish & Submit
          </Button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        onConfirm={handleFinalSubmit}
        title="Submit Exam"
        message="Are you sure you want to submit your exam and view your performance reports?"
        confirmLabel="Submit Exam"
        variant="primary"
      />
    </div>
  );
}
