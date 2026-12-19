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
  toggleLectureComplete: (courseId: string, lectureId: string) => void;

  students: StudentRecord[];
  registerStudentRecord: (
    stu: Omit<StudentRecord, 'id' | 'testsParticipated' | 'lecturesCompleted' | 'joinedAt' | 'status'>
  ) => void;

  subAdmins: SubAdminRecord[];
  updateSubAdminModules: (id: string, modules: AdminModuleKey[]) => void;

  billingHistory: MonthlyBillingRecord[];
  markInvoiceGenerated: (id: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

function mapBackendQuestion(q: any): QuestionItem {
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
    categoryCode: q.categoryCode || 'UPSC',
    subject: q.subject || 'General',
    subTopic: q.subTopic || 'General',
    format,
    titleEn: eng.title || '',
    titleHi: hin.title,
    titleGu: guj.title,
    statements: (eng.statements || []).map((s: any, idx: number) => ({
      id: s.id || `s${idx + 1}`,
      label: s.label || `Statement ${idx + 1}`,
      textEn: s.text || '',
      textHi: hin.statements?.[idx]?.text,
      textGu: guj.statements?.[idx]?.text,
    })),
    options: (eng.options || []).map((o: any, idx: number) => ({
      key: o.key,
      textEn: o.text || '',
      textHi: hin.options?.[idx]?.text,
      textGu: guj.options?.[idx]?.text,
    })),
    correctOption: eng.answer || 'A',
    solutionEn: eng.solution || '',
    solutionHi: hin.solution,
    solutionGu: guj.solution,
    marks: q.marks ?? 2,
    negativeMarks: q.negativeMarks ?? 0.66,
    createdAt: (q.createdAt || '').slice(0, 10),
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

        if (user.role !== 'student') {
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

  const addQuestion = (q: Omit<QuestionItem, 'id' | 'createdAt'>) => {
    const payload = {
      categoryCode: q.categoryCode,
      subject: q.subject,
      subTopic: q.subTopic,
      questionType: q.format === 'direct' ? 'normal' : q.format,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      englishQuestion: {
        title: q.titleEn,
        statements: q.statements.map((s) => ({ id: s.id, label: s.label, text: s.textEn })),
        options: q.options.map((o) => ({ key: o.key, text: o.textEn })),
        answer: q.correctOption,
        solution: q.solutionEn,
      },
      hindiQuestion: q.titleHi ? { title: q.titleHi, solution: q.solutionHi } : undefined,
      gujaratiQuestion: q.titleGu ? { title: q.titleGu, solution: q.solutionGu } : undefined,
    };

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
        toggleLectureComplete,
        students,
        registerStudentRecord,
        subAdmins,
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
