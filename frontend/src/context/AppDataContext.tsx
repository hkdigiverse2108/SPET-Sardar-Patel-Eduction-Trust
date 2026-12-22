import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import apiClient from '@/common/api/apiClient';
import { useAuth } from './AuthContext';
import type {
  ContestItem,
  CourseItem,
  ExamAttemptResult,
  ExamCategory,
  MistakeReasonId,
  MonthlyBillingRecord,
  QuestionItem,
  StudentRecord,
  SubAdminRecord,
  SubjectItem,
} from '@/common/types/domain.types';
import type { AdminModuleKey } from '@/common/types/common.types';
import {
  SEED_BILLING_HISTORY,
  SEED_CATEGORIES,
  SEED_CONTESTS,
  SEED_COURSES,
  SEED_EXAM_RESULT,
  SEED_QUESTIONS,
  SEED_STUDENTS,
  SEED_SUB_ADMINS,
  SEED_SUBJECTS,
} from '@/services/seedData';
import { generateHourlySlots } from '@/common/utils/common.utils';

interface AppDataContextValue {
  categories: ExamCategory[];
  addCategory: (cat: Omit<ExamCategory, 'id'>) => void;
  toggleCategory: (id: string) => void;

  subjects: SubjectItem[];
  addSubject: (sub: Omit<SubjectItem, 'id' | 'questionCount'>) => void;

  questions: QuestionItem[];
  addQuestion: (q: Omit<QuestionItem, 'id' | 'createdAt'>) => void;
  updateQuestion: (id: string, q: Omit<QuestionItem, 'id' | 'createdAt'>) => void;
  deleteQuestion: (id: string) => void;

  contests: ContestItem[];
  addContest: (c: Omit<ContestItem, 'id' | 'currentParticipants' | 'slots'>) => void;
  joinContest: (contestId: string, slotId?: string) => void;

  examResults: ExamAttemptResult[];
  activeResult: ExamAttemptResult;
  setActiveResultId: (id: string) => void;
  submitExamResult: (result: ExamAttemptResult) => void;
  updateMistakeReason: (resultId: string, questionId: string, reason: MistakeReasonId) => void;

  courses: CourseItem[];
  addCourse: (c: Omit<CourseItem, 'id' | 'lectures'>) => void;
  addLectureToCourse: (
    courseId: string,
    lecture: { title: string; durationMinutes: number; videoUrl: string; description: string }
  ) => void;
  updateLectureInCourse: (
    courseId: string,
    lectureId: string,
    lecture: { title: string; durationMinutes: number; videoUrl: string; description: string }
  ) => void;
  deleteLectureFromCourse: (courseId: string, lectureId: string) => void;
  toggleLectureComplete: (courseId: string, lectureId: string) => void;

  students: StudentRecord[];
  registerStudentRecord: (
    stu: Omit<StudentRecord, 'id' | 'testsParticipated' | 'lecturesCompleted' | 'joinedAt' | 'status'>
  ) => void;
  deleteStudent: (id: string) => void;

  subAdmins: SubAdminRecord[];
  addSubAdmin: (payload: {
    name: string;
    email: string;
    password: string;
    roleTitle: string;
    allowedModules: AdminModuleKey[];
  }) => Promise<void>;
  updateSubAdminModules: (id: string, modules: AdminModuleKey[]) => void;

  billingHistory: MonthlyBillingRecord[];
  markInvoiceGenerated: (id: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export function mapBackendQuestion(q: any): QuestionItem {
  const eng = q.englishQuestion || {};
  const hin = q.hindiQuestion || {};
  const guj = q.gujaratiQuestion || {};
  const format = q.questionType === 'pair' || q.questionType === 'pair-csat'
    ? 'pair'
    : q.questionType === 'normal' || q.questionType === 'normal-csat'
    ? 'direct'
    : 'statement';

  return {
    id: q._id || q.id,
    contestId: q.contestId ? String(q.contestId) : undefined,
    categoryCode: q.categoryCode || 'UPSC',
    categoryType: q.categoryType || 'concept',
    subject: q.subject || 'General',
    subTopic: q.subTopic || 'General',
    format,
    questionType: q.questionType || format,
    imageUrl: eng.imageUrl || q.imageUrl || '',
    titleEn: eng.title || '',
    titleHi: hin.title,
    titleGu: guj.title,
    lastQuestionEn: eng.lastQuestion || '',
    lastQuestionHi: hin.lastQuestion || '',
    lastQuestionGu: guj.lastQuestion || '',
    statements: (eng.statements || []).map((s: any, idx: number) => ({
      id: s.id || `s${idx + 1}`,
      label: s.label || `Statement ${idx + 1}`,
      textEn: s.text || '',
      textHi: hin.statements?.[idx]?.text,
      textGu: guj.statements?.[idx]?.text,
      imageUrl: s.imageUrl || '',
    })),
    pairColumns: eng.pairColumns || [],
    pairRows: eng.pairRows || [],
    pairColumnsHi: hin.pairColumns || [],
    pairRowsHi: hin.pairRows || [],
    pairColumnsGu: guj.pairColumns || [],
    pairRowsGu: guj.pairRows || [],
    options: (eng.options || []).map((o: any, idx: number) => ({
      key: o.key,
      textEn: o.text || '',
      textHi: hin.options?.[idx]?.text,
      textGu: guj.options?.[idx]?.text,
      imageUrl: o.imageUrl || '',
    })),
    correctOption: eng.answer || 'A',
    solutionEn: eng.solution || '',
    solutionHi: hin.solution,
    solutionGu: guj.solution,
    solutionImageUrl: eng.solutionImageUrl || '',
    marks: q.marks ?? 2,
    negativeMarks: q.negativeMarks ?? 0.66,
    createdAt: (q.createdAt || '').slice(0, 10),
  };
}

function mapBackendQaTypeToConfidence(type: string): ExamAttemptResult['attempts'][string]['confidenceTag'] {
  switch (type) {
    case '100%Sure':
      return '100_sure';
    case 'logicPlay':
      return 'logic_play';
    case 'intuitionHit':
      return 'intuition';
    case 'blindFire':
      return 'blind_fire';
    case 'fearDriverSkip':
      return 'fear_driver_skip';
    case 'skip':
      return 'skip';
    default:
      return null;
  }
}

function mapBackendWhyFalseToMistake(whyFalse: string | null | undefined): MistakeReasonId | undefined {
  switch (whyFalse) {
    case 'sillyMistake':
      return 'silly_mistake';
    case 'conceptMistake':
      return 'concept_mistake';
    case 'revisionLacking':
      return 'revision_lacking';
    case 'outOfMaterial':
      return 'out_of_material';
    case 'currentAffairNotRead':
      return 'current_affair_not_read';
    default:
      return undefined;
  }
}

function mapFrontendMistakeToWhyFalse(reason: MistakeReasonId): string {
  switch (reason) {
    case 'silly_mistake':
      return 'sillyMistake';
    case 'concept_mistake':
      return 'conceptMistake';
    case 'revision_lacking':
      return 'revisionLacking';
    case 'out_of_material':
      return 'outOfMaterial';
    case 'current_affair_not_read':
      return 'currentAffairNotRead';
  }
}

function mapBackendAttemptToResult(qa: any): ExamAttemptResult {
  const contestObj = typeof qa.contestId === 'object' && qa.contestId ? qa.contestId : {};
  const contestId = contestObj._id || String(qa.contestId || '');
  const mappedQuestions: QuestionItem[] = (qa.questions || []).map(mapBackendQuestion);

  const attemptsMap: ExamAttemptResult['attempts'] = {};
  (qa.answers || []).forEach((ans: any) => {
    const qId = String(ans.questionId);
    const eliminated: ('A' | 'B' | 'C' | 'D')[] = [];
    if (ans.eliminateOptionA) eliminated.push('A');
    if (ans.eliminateOptionB) eliminated.push('B');
    if (ans.eliminateOptionC) eliminated.push('C');
    if (ans.eliminateOptionD) eliminated.push('D');

    attemptsMap[qId] = {
      questionId: qId,
      selectedOption: ans.answer || null,
      statementMarks: ans.statementMarks || {},
      eliminatedOptions: eliminated,
      confidenceTag: mapBackendQaTypeToConfidence(ans.type),
      timeSpentSeconds: ans.timeSpentSeconds ?? 0,
      mistakeReason: mapBackendWhyFalseToMistake(ans.whyFalse),
    };
  });

  const correctCount = qa.totalRightAnswer ?? 0;
  const incorrectCount = qa.totalWrongAnswer ?? 0;
  const skippedCount = qa.totalSkippedAnswer ?? 0;
  const attempted = correctCount + incorrectCount;
  const accuracyPercent = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;

  return {
    id: String(qa._id),
    contestId,
    contestTitle: contestObj.title || 'Mock Contest',
    categoryCode: qa.categoryCode || contestObj.categoryCode || 'UPSC',
    isMixedSubject: Boolean(qa.isMixedSubject),
    submittedAt: qa.updatedAt || qa.createdAt || new Date().toISOString(),
    totalQuestions: mappedQuestions.length || (qa.answers || []).length,
    correctCount,
    incorrectCount,
    skippedCount,
    score: Number((qa.totalPoints ?? 0).toFixed(2)),
    maxScore: qa.maxPoints ?? 0,
    accuracyPercent,
    rank: qa.rank ?? 1,
    totalParticipants: Math.max(contestObj.currentParticipants ?? 1, 1),
    totalTimeSeconds: qa.totalTimeSeconds ?? 0,
    attempts: attemptsMap,
    questions: mappedQuestions,
  };
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();

  const [categories, setCategories] = useState<ExamCategory[]>(SEED_CATEGORIES);
  const [subjects, setSubjects] = useState<SubjectItem[]>(SEED_SUBJECTS);
  const [questions, setQuestions] = useState<QuestionItem[]>(SEED_QUESTIONS);
  const [contests, setContests] = useState<ContestItem[]>(SEED_CONTESTS);
  const [examResults, setExamResults] = useState<ExamAttemptResult[]>([SEED_EXAM_RESULT]);
  const [activeResultId, setActiveResultId] = useState<string>(SEED_EXAM_RESULT.id);
  const [courses, setCourses] = useState<CourseItem[]>(SEED_COURSES);
  const [students, setStudents] = useState<StudentRecord[]>(SEED_STUDENTS);
  const [subAdmins, setSubAdmins] = useState<SubAdminRecord[]>(SEED_SUB_ADMINS);
  const [billingHistory, setBillingHistory] = useState<MonthlyBillingRecord[]>(SEED_BILLING_HISTORY);

  const syncPublicCatalog = useCallback(async () => {
    try {
      const [catRes, subRes] = await Promise.all([
        apiClient.get('/categories'),
        apiClient.get('/subjects'),
      ]);
      if (Array.isArray(catRes.data?.data)) {
        setCategories(
          catRes.data.data.map((c: any) => ({
            id: c._id,
            name: c.name,
            code: c.code,
            languages: c.languages || ['en'],
            isActive: c.isActive,
          }))
        );
      }
      if (Array.isArray(subRes.data?.data)) {
        setSubjects(
          subRes.data.data.map((s: any) => ({
            id: s._id,
            name: s.name,
            categoryCode: s.categoryCode || 'BOTH',
            subTopics: s.subTopics || [],
            questionCount: s.questionCount || 0,
          }))
        );
      }
    } catch {
      // Fallback gracefully if offline
    }
  }, []);

  useEffect(() => {
    syncPublicCatalog();
  }, [syncPublicCatalog]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const loadAuthenticatedData = async () => {
      try {
        const [cntRes, crsRes] = await Promise.all([
          apiClient.get('/contests'),
          apiClient.get('/courses'),
        ]);

        if (Array.isArray(cntRes.data?.data)) {
          setContests(
            cntRes.data.data.map((c: any) => ({
              id: c._id,
              title: c.title,
              type: c.type,
              categoryCode: c.categoryCode,
              subjects: c.subjects || [],
              questionCount: c.questionCount,
              durationMinutes: c.durationMinutes,
              entryFee: c.entryFee ?? 0,
              prizePerStudent: c.prizePerStudent ?? 0,
              maxParticipants: c.maxParticipants ?? 100,
              currentParticipants: c.currentParticipants ?? 0,
              prizeTiers: (c.ranks || []).map((r: any) => ({
                rankFrom: r.startPlace,
                rankTo: r.endPlace,
                amount: r.price,
              })),
              startDate: (c.startDate || '').slice(0, 10),
              endDate: (c.endDate || '').slice(0, 10),
              isAutoGenerated: Boolean(c.isAutoGenerated),
              status: c.status === 'completed' ? 'completed' : 'active',
              slots: (c.slots || []).map((s: any) => ({
                id: s.slotId,
                label: s.label,
                startTime: s.startTime,
                endTime: s.endTime,
                bookedCount: s.bookedCount ?? 0,
                maxCapacity: s.maxCapacity ?? 100,
              })),
              isJoined: (c.joinedUsers || []).some((j: any) => j.userId === user.id),
            }))
          );
        }

        if (Array.isArray(crsRes.data?.data)) {
          setCourses(
            crsRes.data.data.map((crs: any) => ({
              id: crs._id,
              title: crs.title,
              categoryCode: crs.categoryCode,
              instructor: crs.instructor,
              description: crs.description,
              thumbnailColor: crs.thumbnailColor || '#4f46e5',
              lectures: (crs.lectures || []).map((l: any) => ({
                id: l._id,
                title: l.title,
                durationMinutes: l.durationMinutes,
                videoUrl: l.videoUrl,
                description: l.description,
                order: l.order,
                isCompleted: (l.completedByUserIds || []).includes(user.id),
              })),
            }))
          );
        }

        if (user.role === 'student') {
          try {
            const myAttemptsRes = await apiClient.get('/qa/my-attempts');
            if (Array.isArray(myAttemptsRes.data?.data)) {
              const mappedResults = myAttemptsRes.data.data.map(mapBackendAttemptToResult);
              setExamResults(mappedResults);
              if (mappedResults[0]) {
                setActiveResultId(mappedResults[0].id);
              }
            }
          } catch {
            // Keep fallback state if endpoint unreachable
          }
        } else {
          const [stuRes, qRes, subAdmRes, finRes] = await Promise.allSettled([
            apiClient.get('/admin/students'),
            apiClient.get('/admin/questions'),
            apiClient.get('/admin/sub-admins'),
            apiClient.get('/admin/finance/billing'),
          ]);

          if (stuRes.status === 'fulfilled' && Array.isArray(stuRes.value.data?.data?.items)) {
            setStudents(
              stuRes.value.data.data.items.map((s: any) => ({
                id: s._id,
                name: s.name,
                email: s.email,
                mobile: s.mobile || '',
                city: s.city || '',
                organization: s.organization || 'SPET',
                otrNumber: s.otrNumber || '-',
                categories: s.categories || [],
                testsParticipated: s.testsParticipated ?? 0,
                lecturesCompleted: s.lecturesCompleted ?? 0,
                joinedAt: (s.createdAt || '').slice(0, 10),
                status: s.isActive ? 'active' : 'inactive',
              }))
            );
          }

          if (qRes.status === 'fulfilled' && Array.isArray(qRes.value.data?.data)) {
            setQuestions(qRes.value.data.data.map(mapBackendQuestion));
          }

          if (subAdmRes.status === 'fulfilled' && Array.isArray(subAdmRes.value.data?.data)) {
            setSubAdmins(
              subAdmRes.value.data.data.map((a: any) => ({
                id: a._id,
                name: a.name,
                email: a.email,
                roleTitle: a.roleTitle || 'Sub-Admin',
                allowedModules: a.allowedModules || [],
                status: a.isActive ? 'active' : 'inactive',
                createdAt: (a.createdAt || '').slice(0, 10),
              }))
            );
          }

          if (finRes.status === 'fulfilled' && finRes.value.data?.data?.currentMonth) {
            const cm = finRes.value.data.data.currentMonth;
            setBillingHistory([
              {
                id: `bill-${cm.monthKey}`,
                monthLabel: cm.monthLabel,
                monthKey: cm.monthKey,
                previousStudents: cm.previousStudents,
                newStudents: cm.newStudents,
                totalActiveStudents: cm.totalActiveStudents,
                ratePerStudent: cm.ratePerStudent,
                subtotal: cm.subtotal,
                gstAmount: cm.gstAmount,
                totalAmount: cm.totalAmount,
                invoiceNumber: cm.invoiceNumber,
                status: 'generated',
              },
            ]);
          }
        }
      } catch {
        // Keep current state on transient network error
      }
    };

    loadAuthenticatedData();
  }, [isAuthenticated, user]);

  const addCategory = (cat: Omit<ExamCategory, 'id'>) => {
    apiClient
      .post('/admin/categories', cat)
      .then((res) => {
        const c = res.data.data;
        setCategories((prev) => [
          ...prev,
          { id: c._id, name: c.name, code: c.code, languages: c.languages, isActive: c.isActive },
        ]);
      })
      .catch(() => {
        setCategories((prev) => [...prev, { ...cat, id: `cat-${Date.now()}` }]);
      });
  };

  const toggleCategory = (id: string) => {
    apiClient.patch(`/admin/categories/${id}/toggle`).catch(() => {});
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const addSubject = (sub: Omit<SubjectItem, 'id' | 'questionCount'>) => {
    apiClient
      .post('/admin/subjects', sub)
      .then((res) => {
        const s = res.data.data;
        setSubjects((prev) => [
          ...prev,
          { id: s._id, name: s.name, categoryCode: s.categoryCode, subTopics: s.subTopics, questionCount: 0 },
        ]);
      })
      .catch(() => {
        setSubjects((prev) => [...prev, { ...sub, id: `sub-${Date.now()}`, questionCount: 0 }]);
      });
  };

  const buildQuestionPayload = (q: Omit<QuestionItem, 'id' | 'createdAt'>) => ({
    contestId: q.contestId || null,
    categoryCode: q.categoryCode,
    categoryType: q.categoryType || 'concept',
    subject: q.subject,
    subTopic: q.subTopic,
    questionType: q.questionType || (q.format === 'direct' ? 'normal' : q.format),
    imageUrl: q.imageUrl || undefined,
    marks: q.marks,
    negativeMarks: q.negativeMarks,
    englishQuestion: {
      title: q.titleEn,
      imageUrl: q.imageUrl || '',
      lastQuestion: q.lastQuestionEn || '',
      statements: q.statements.map((s) => ({
        id: s.id,
        label: s.label,
        text: s.textEn,
        imageUrl: s.imageUrl || '',
      })),
      pairColumns: q.pairColumns || [],
      pairRows: q.pairRows || [],
      options: q.options.map((o) => ({
        key: o.key,
        text: o.textEn,
        imageUrl: o.imageUrl || '',
      })),
      answer: q.correctOption,
      solution: q.solutionEn,
      solutionImageUrl: q.solutionImageUrl || '',
    },
    hindiQuestion:
      q.titleHi || q.solutionHi || q.options.some((o) => o.textHi) || (q.pairRowsHi && q.pairRowsHi.length > 0)
        ? {
            title: q.titleHi || '',
            lastQuestion: q.lastQuestionHi || '',
            statements: q.statements.map((s) => ({
              id: s.id,
              label: s.label,
              text: s.textHi || '',
            })),
            pairColumns: q.pairColumnsHi || [],
            pairRows: q.pairRowsHi || [],
            options: q.options.map((o) => ({ key: o.key, text: o.textHi || '' })),
            answer: q.correctOption,
            solution: q.solutionHi || '',
          }
        : undefined,
    gujaratiQuestion:
      q.titleGu || q.solutionGu || q.options.some((o) => o.textGu) || (q.pairRowsGu && q.pairRowsGu.length > 0)
        ? {
            title: q.titleGu || '',
            lastQuestion: q.lastQuestionGu || '',
            statements: q.statements.map((s) => ({
              id: s.id,
              label: s.label,
              text: s.textGu || '',
            })),
            pairColumns: q.pairColumnsGu || [],
            pairRows: q.pairRowsGu || [],
            options: q.options.map((o) => ({ key: o.key, text: o.textGu || '' })),
            answer: q.correctOption,
            solution: q.solutionGu || '',
          }
        : undefined,
  });

  const addQuestion = (q: Omit<QuestionItem, 'id' | 'createdAt'>) => {
    const payload = buildQuestionPayload(q);
    apiClient
      .post('/admin/questions', payload)
      .then((res) => {
        setQuestions((prev) => [mapBackendQuestion(res.data.data), ...prev]);
      })
      .catch(() => {
        setQuestions((prev) => [
          { ...q, id: `q-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) },
          ...prev,
        ]);
      });
  };

  const updateQuestion = (id: string, q: Omit<QuestionItem, 'id' | 'createdAt'>) => {
    const payload = buildQuestionPayload(q);
    apiClient
      .put(`/admin/questions/${id}`, payload)
      .then((res) => {
        const updated = mapBackendQuestion(res.data.data);
        setQuestions((prev) => prev.map((item) => (item.id === id ? updated : item)));
      })
      .catch(() => {
        setQuestions((prev) =>
          prev.map((item) =>
            item.id === id ? { ...q, id, createdAt: item.createdAt } : item
          )
        );
      });
  };

  const deleteQuestion = (id: string) => {
    apiClient.delete(`/admin/questions/${id}`).catch(() => {});
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const addContest = (c: Omit<ContestItem, 'id' | 'currentParticipants' | 'slots'>) => {
    const payload = {
      ...c,
      ranks: c.prizeTiers.map((t) => ({ startPlace: t.rankFrom, endPlace: t.rankTo, price: t.amount })),
    };
    apiClient
      .post('/admin/contests', payload)
      .then((res) => {
        const created = res.data.data;
        setContests((prev) => [
          {
            ...c,
            id: created._id,
            currentParticipants: 0,
            slots: (created.slots || []).map((s: any) => ({
              id: s.slotId,
              label: s.label,
              startTime: s.startTime,
              endTime: s.endTime,
              bookedCount: 0,
              maxCapacity: s.maxCapacity,
            })),
          },
          ...prev,
        ]);
      })
      .catch(() => {
        setContests((prev) => [
          {
            ...c,
            id: `cnt-${Date.now()}`,
            currentParticipants: 0,
            slots: c.type === 'mega' ? generateHourlySlots(c.startDate, 12) : undefined,
          },
          ...prev,
        ]);
      });
  };

  const joinContest = (contestId: string, slotId?: string) => {
    apiClient.post(`/contests/${contestId}/join`, { slotId }).catch(() => {});
    setContests((prev) =>
      prev.map((c) => {
        if (c.id !== contestId) return c;
        return {
          ...c,
          isJoined: true,
          bookedSlotId: slotId ?? c.bookedSlotId,
          currentParticipants: Math.min(c.maxParticipants, c.currentParticipants + 1),
        };
      })
    );
  };

  const submitExamResult = (result: ExamAttemptResult) => {
    setExamResults((prev) => [result, ...prev]);
    setActiveResultId(result.id);
  };

  const updateMistakeReason = (resultId: string, questionId: string, reason: MistakeReasonId) => {
    apiClient
      .patch('/qa/why-false', {
        qaId: resultId,
        questionId,
        whyFalse: mapFrontendMistakeToWhyFalse(reason),
      })
      .catch(() => {});
    setExamResults((prev) =>
      prev.map((res) => {
        if (res.id !== resultId) return res;
        const existingAttempt = res.attempts[questionId];
        if (!existingAttempt) return res;
        return {
          ...res,
          attempts: {
            ...res.attempts,
            [questionId]: { ...existingAttempt, mistakeReason: reason },
          },
        };
      })
    );
  };

  const addCourse = (c: Omit<CourseItem, 'id' | 'lectures'>) => {
    apiClient
      .post('/admin/courses', c)
      .then((res) => {
        setCourses((prev) => [...prev, { ...c, id: res.data.data._id, lectures: [] }]);
      })
      .catch(() => {
        setCourses((prev) => [...prev, { ...c, id: `crs-${Date.now()}`, lectures: [] }]);
      });
  };

  const addLectureToCourse = (
    courseId: string,
    lecture: { title: string; durationMinutes: number; videoUrl: string; description: string }
  ) => {
    apiClient.post(`/admin/courses/${courseId}/lectures`, lecture).catch(() => {});
    setCourses((prev) =>
      prev.map((crs) => {
        if (crs.id !== courseId) return crs;
        return {
          ...crs,
          lectures: [
            ...crs.lectures,
            {
              ...lecture,
              id: `lec-${Date.now()}`,
              order: crs.lectures.length + 1,
              isCompleted: false,
            },
          ],
        };
      })
    );
  };

  const updateLectureInCourse = (
    courseId: string,
    lectureId: string,
    lecture: { title: string; durationMinutes: number; videoUrl: string; description: string }
  ) => {
    apiClient
      .put(`/admin/courses/${courseId}/lectures/${lectureId}`, lecture)
      .catch(() => {});
    setCourses((prev) =>
      prev.map((crs) => {
        if (crs.id !== courseId) return crs;
        return {
          ...crs,
          lectures: crs.lectures.map((lec) =>
            lec.id === lectureId ? { ...lec, ...lecture } : lec
          ),
        };
      })
    );
  };

  const deleteLectureFromCourse = (courseId: string, lectureId: string) => {
    apiClient
      .delete(`/admin/courses/${courseId}/lectures/${lectureId}`)
      .catch(() => {});
    setCourses((prev) =>
      prev.map((crs) => {
        if (crs.id !== courseId) return crs;
        return {
          ...crs,
          lectures: crs.lectures.filter((lec) => lec.id !== lectureId),
        };
      })
    );
  };

  const deleteStudent = (id: string) => {
    apiClient.delete(`/admin/students/${id}`).catch(() => {});
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleLectureComplete = (courseId: string, lectureId: string) => {
    apiClient.post(`/courses/${courseId}/lectures/${lectureId}/complete`).catch(() => {});
    setCourses((prev) =>
      prev.map((crs) => {
        if (crs.id !== courseId) return crs;
        return {
          ...crs,
          lectures: crs.lectures.map((lec) =>
            lec.id === lectureId ? { ...lec, isCompleted: !lec.isCompleted } : lec
          ),
        };
      })
    );
  };

  const registerStudentRecord = (
    stu: Omit<StudentRecord, 'id' | 'testsParticipated' | 'lecturesCompleted' | 'joinedAt' | 'status'>
  ) => {
    setStudents((prev) => [
      {
        ...stu,
        id: `stu-${Date.now()}`,
        testsParticipated: 0,
        lecturesCompleted: 0,
        joinedAt: new Date().toISOString().slice(0, 10),
        status: 'active',
      },
      ...prev,
    ]);
  };

  const addSubAdmin = async (payload: {
    name: string;
    email: string;
    password: string;
    roleTitle: string;
    allowedModules: AdminModuleKey[];
  }) => {
    const res = await apiClient.post('/admin/sub-admins', payload);
    const created = res.data?.data;
    if (created) {
      setSubAdmins((prev) => [
        {
          id: created._id,
          name: created.name,
          email: created.email,
          roleTitle: created.roleTitle || payload.roleTitle || 'Sub-Admin',
          allowedModules: created.allowedModules || payload.allowedModules,
          status: created.isActive === false ? 'inactive' : 'active',
          createdAt: (created.createdAt || new Date().toISOString()).slice(0, 10),
        },
        ...prev,
      ]);
    }
  };

  const updateSubAdminModules = (id: string, modules: AdminModuleKey[]) => {
    apiClient.patch(`/admin/sub-admins/${id}/permissions`, { allowedModules: modules }).catch(() => {});
    setSubAdmins((prev) =>
      prev.map((adm) => (adm.id === id ? { ...adm, allowedModules: modules } : adm))
    );
  };

  const markInvoiceGenerated = (id: string) => {
    setBillingHistory((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'generated' } : b))
    );
  };

  const activeResult =
    examResults.find((r) => r.id === activeResultId) ?? examResults[0] ?? SEED_EXAM_RESULT;

  return (
    <AppDataContext.Provider
      value={{
        categories,
        addCategory,
        toggleCategory,
        subjects,
        addSubject,
        questions,
        addQuestion,
        updateQuestion,
        deleteQuestion,
        contests,
        addContest,
        joinContest,
        examResults,
        activeResult,
        setActiveResultId,
        submitExamResult,
        updateMistakeReason,
        courses,
        addCourse,
        addLectureToCourse,
        updateLectureInCourse,
        deleteLectureFromCourse,
        toggleLectureComplete,
        students,
        registerStudentRecord,
        deleteStudent,
        subAdmins,
        addSubAdmin,
        updateSubAdminModules,
        billingHistory,
        markInvoiceGenerated,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
