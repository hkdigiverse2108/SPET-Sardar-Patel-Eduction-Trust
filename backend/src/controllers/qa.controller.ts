import type { Response } from 'express';
import mongoose from 'mongoose';
import { ContestModel } from '../models/Contest.model';
import { QuestionModel } from '../models/Question.model';
import { QaAttemptModel } from '../models/QaAttempt.model';
import { ACCURACY_BANDS, CONTEST_STATUS, Q_A_TYPE, WHY_FALSE } from '../common/constants';
import { sendError, sendSuccess } from '../common/response';
import { buildCacheKey, delCacheByPattern, getCache, setCache } from '../config/redis';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

export async function startQaAttempt(req: AuthenticatedRequest, res: Response) {
  try {
    const { contestId, isPractice = false } = req.body;
    const contest = await ContestModel.findById(contestId);
    if (!contest || contest.isDeleted) return sendError(res, 404, 'Contest not found');

    const qFilter: any = { isDeleted: false, categoryCode: contest.categoryCode };
    if (contest.subjects.length > 0 && !contest.subjects.includes('Full Mixed Subject')) {
      qFilter.subject = { $in: contest.subjects };
    }

    let questions = await QuestionModel.find({ isDeleted: false, contestId: contest._id })
      .limit(contest.questionCount)
      .lean();
    if (questions.length === 0) {
      questions = await QuestionModel.find(qFilter).limit(contest.questionCount).lean();
    }
    if (questions.length === 0) {
      questions = await QuestionModel.find({ isDeleted: false, categoryCode: contest.categoryCode })
        .limit(contest.questionCount)
        .lean();
    }
    if (questions.length === 0) {
      questions = await QuestionModel.find({ isDeleted: false }).limit(contest.questionCount).lean();
    }

    const userId = new mongoose.Types.ObjectId(req.user!.userId);
    const completedAttempt = await QaAttemptModel.findOne({
      contestId: contest._id,
      userId,
      isDeleted: false,
      status: CONTEST_STATUS.COMPLETED,
    });
    if (completedAttempt && !isPractice) {
      return sendError(
        res,
        400,
        'You have already attempted this contest. Multiple attempts are not allowed.'
      );
    }

    if (!contest.isLifetime && contest.type !== 'on_the_spot' && contest.endDate) {
      const endMs = new Date(contest.endDate).getTime();
      const tenMinutesMs = 10 * 60 * 1000;
      if (!Number.isNaN(endMs) && Date.now() > endMs + tenMinutesMs) {
        return sendError(
          res,
          400,
          'You missed the contest! The contest window has ended.'
        );
      }
    }

    const attemptCount = await QaAttemptModel.countDocuments({
      contestId: contest._id,
      userId,
      isDeleted: false,
    });

    const qa = await QaAttemptModel.create({
      userId,
      contestId: contest._id,
      categoryCode: contest.categoryCode,
      isMixedSubject:
        contest.subjects.length > 1 || contest.subjects.includes('Full Mixed Subject'),
      positiveMarks: contest.positiveMarks,
      negativeMarks: contest.negativeMarks,
      stackNumber: contest.stackNumber,
      maxPoints: questions.length * contest.positiveMarks,
      isPractice: Boolean(isPractice),
      attemptNumber: attemptCount + 1,
      status: CONTEST_STATUS.ONGOING,
      answers: questions.map((q, idx) => {
        const qNum = (idx + 1) % 10 || 10;
        return {
          questionId: q._id,
          type: Q_A_TYPE.SKIP,
          answer: null,
          rightAnswer: q.englishQuestion.answer,
          is2XStack: qNum === contest.stackNumber,
          eliminateOption: 0,
          eliminateOptionA: false,
          eliminateOptionB: false,
          eliminateOptionC: false,
          eliminateOptionD: false,
          statementMarks: {},
          whyFalse: null,
          isAnsweredTrue: null,
          timeSpentSeconds: 0,
        };
      }),
    });

    return sendSuccess(res, 201, 'Exam session started', {
      qaId: qa._id,
      contest,
      questions,
    });
  } catch (error: any) {
    return sendError(res, 500, 'Failed to start exam session.', error.message);
  }
}

export async function submitQaAttempt(req: AuthenticatedRequest, res: Response) {
  try {
    const { qaId, answers = [], totalTimeSeconds = 0 } = req.body;
    const qa = await QaAttemptModel.findById(qaId);
    if (!qa || qa.isDeleted) return sendError(res, 404, 'QA attempt not found');

    const questionIds = answers.map((a: any) => new mongoose.Types.ObjectId(a.questionId));
    const questionDocs = await QuestionModel.find({ _id: { $in: questionIds } }).lean();
    const qMap = new Map(questionDocs.map((q) => [q._id.toString(), q]));

    let totalPoints = 0;
    let totalRightAnswer = 0;
    let totalWrongAnswer = 0;
    let totalSkippedAnswer = 0;

    const evaluatedAnswers = answers.map((ans: any, idx: number) => {
      const q = qMap.get(String(ans.questionId));
      const rightAnswer = q?.englishQuestion?.answer || null;
      const qNum = (idx + 1) % 10 || 10;
      const is2XStack = Boolean(ans.is2XStack ?? qNum === qa.stackNumber);
      const effectivePosMarks = is2XStack ? qa.positiveMarks * 2 : qa.positiveMarks;

      const isSkipMode =
        ans.type === Q_A_TYPE.SKIP || ans.type === Q_A_TYPE.FEAR_DRIVER_SKIP || !ans.answer;

      let isAnsweredTrue: boolean | null = null;
      if (isSkipMode) {
        totalSkippedAnswer++;
      } else if (ans.answer === rightAnswer) {
        isAnsweredTrue = true;
        totalRightAnswer++;
        totalPoints += effectivePosMarks;
      } else {
        isAnsweredTrue = false;
        totalWrongAnswer++;
        totalPoints -= qa.negativeMarks;
      }

      const elimCount = [
        ans.eliminateOptionA,
        ans.eliminateOptionB,
        ans.eliminateOptionC,
        ans.eliminateOptionD,
      ].filter(Boolean).length;

      return {
        questionId: new mongoose.Types.ObjectId(ans.questionId),
        type: ans.type || Q_A_TYPE.SKIP,
        answer: isSkipMode ? null : ans.answer,
        rightAnswer,
        is2XStack,
        eliminateOption: ans.eliminateOption ?? elimCount,
        eliminateOptionA: Boolean(ans.eliminateOptionA),
        eliminateOptionB: Boolean(ans.eliminateOptionB),
        eliminateOptionC: Boolean(ans.eliminateOptionC),
        eliminateOptionD: Boolean(ans.eliminateOptionD),
        statementMarks: ans.statementMarks || {},
        whyFalse: ans.whyFalse || null,
        isAnsweredTrue,
        timeSpentSeconds: Number(ans.timeSpentSeconds) || 0,
      };
    });

    qa.answers = evaluatedAnswers;
    qa.totalPoints = Number(totalPoints.toFixed(2));
    qa.totalRightAnswer = totalRightAnswer;
    qa.totalWrongAnswer = totalWrongAnswer;
    qa.totalSkippedAnswer = totalSkippedAnswer;
    qa.totalTimeSeconds = Number(totalTimeSeconds);
    qa.isPlayed = true;
    qa.status = CONTEST_STATUS.COMPLETED;
    await qa.save();

    await delCacheByPattern('qa:*');
    await delCacheByPattern('report:*');
    await delCacheByPattern('admin:dashboard:*');

    return sendSuccess(res, 200, 'Exam submitted and evaluated', qa);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to submit exam.', error.message);
  }
}

export async function getExamReports(req: AuthenticatedRequest, res: Response) {
  try {
    const { qaId } = req.params;
    const cacheKey = buildCacheKey('report:detail', { qaId });
    const cached = await getCache(cacheKey);
    if (cached) return sendSuccess(res, 200, 'Report fetched (cached)', cached);

    const qa = await QaAttemptModel.findById(qaId).populate('contestId').lean();
    if (!qa || qa.isDeleted) return sendError(res, 404, 'Attempt not found');

    const questionIds = qa.answers.map((a) => a.questionId);
    const questions = await QuestionModel.find({ _id: { $in: questionIds } }).lean();
    const qMap = new Map(questions.map((q) => [q._id.toString(), q]));

    // 1. Confidence Strategy Metrics (all 6 BEF Q_A_TYPEs)
    const qaTypeMetrics: Record<string, { total: number; correct: number; wrong: number; accuracy: number }> = {};
    for (const val of Object.values(Q_A_TYPE)) {
      const matching = qa.answers.filter((a) => a.type === val);
      const correct = matching.filter((a) => a.isAnsweredTrue === true).length;
      const wrong = matching.filter((a) => a.isAnsweredTrue === false).length;
      qaTypeMetrics[val] = {
        total: matching.length,
        correct,
        wrong,
        accuracy: matching.length ? Math.round((correct / matching.length) * 100) : 0,
      };
    }

    // 2. Summary Report (Subject if mixed, SubTopic if single-subject)
    const groupKey = qa.isMixedSubject ? 'subject' : 'subTopic';
    const summaryMap: Record<string, { label: string; total: number; attempted: number; correct: number }> = {};
    for (const ans of qa.answers) {
      const q = qMap.get(ans.questionId.toString());
      if (!q) continue;
      const key = q[groupKey];
      if (!summaryMap[key]) summaryMap[key] = { label: key, total: 0, attempted: 0, correct: 0 };
      summaryMap[key].total += 1;
      if (ans.answer) {
        summaryMap[key].attempted += 1;
        if (ans.isAnsweredTrue) summaryMap[key].correct += 1;
      }
    }

    const summary = Object.values(summaryMap).map((item) => {
      const accuracy = item.attempted ? Math.round((item.correct / item.attempted) * 100) : 0;
      const band = ACCURACY_BANDS.find((b) => accuracy >= b.min && accuracy <= b.max) || ACCURACY_BANDS[0];
      return { ...item, accuracy, band: band.label };
    });

    // 3. Elimination Skill Report (0, 1, 2 options eliminated)
    const eliminationSkill = [0, 1, 2].map((elimCount) => {
      const matching = qa.answers.filter((a) => a.answer && a.eliminateOption === elimCount);
      const correct = matching.filter((a) => a.isAnsweredTrue === true).length;
      return {
        eliminatedCount: elimCount,
        total: matching.length,
        correct,
        accuracy: matching.length ? Math.round((correct / matching.length) * 100) : 0,
      };
    });

    // 4. Competitor Analysis + Leaderboard
    const allAttempts = await QaAttemptModel.find({
      contestId: qa.contestId,
      isPlayed: true,
      isDeleted: false,
    })
      .populate('userId', 'name city organization')
      .sort({ totalPoints: -1 })
      .lean();

    const rankIndex = allAttempts.findIndex((a) => a._id.toString() === qa._id.toString());
    const rank = rankIndex >= 0 ? rankIndex + 1 : 1;
    const topper = allAttempts[0] || qa;
    const others = allAttempts.filter(
      (a) => a._id.toString() !== qa._id.toString() && a._id.toString() !== topper._id.toString()
    );

    const othersAvg = others.length
      ? {
          correct: Math.round(others.reduce((s, a) => s + a.totalRightAnswer, 0) / others.length),
          incorrect: Math.round(others.reduce((s, a) => s + a.totalWrongAnswer, 0) / others.length),
          skipped: Math.round(others.reduce((s, a) => s + a.totalSkippedAnswer, 0) / others.length),
          score: Number((others.reduce((s, a) => s + a.totalPoints, 0) / others.length).toFixed(2)),
        }
      : {
          correct: Math.max(0, Math.round(qa.answers.length * 0.5)),
          incorrect: Math.max(0, Math.round(qa.answers.length * 0.25)),
          skipped: Math.max(0, Math.round(qa.answers.length * 0.25)),
          score: Number((qa.maxPoints * 0.45).toFixed(2)),
        };

    const payload = {
      overview: {
        qaId: qa._id,
        contestTitle: (qa.contestId as any)?.title || 'Contest',
        score: qa.totalPoints,
        maxScore: qa.maxPoints,
        correct: qa.totalRightAnswer,
        incorrect: qa.totalWrongAnswer,
        skipped: qa.totalSkippedAnswer,
        rank,
        totalParticipants: Math.max(allAttempts.length, 1),
        totalTimeSeconds: qa.totalTimeSeconds,
        accuracyPercent:
          qa.totalRightAnswer + qa.totalWrongAnswer > 0
            ? Math.round((qa.totalRightAnswer / (qa.totalRightAnswer + qa.totalWrongAnswer)) * 100)
            : 0,
        qaTypeMetrics,
      },
      summary,
      eliminationSkill,
      competitorAnalysis: {
        you: {
          correct: qa.totalRightAnswer,
          incorrect: qa.totalWrongAnswer,
          skipped: qa.totalSkippedAnswer,
          score: qa.totalPoints,
        },
        othersAvg,
        topper: {
          correct: topper.totalRightAnswer,
          incorrect: topper.totalWrongAnswer,
          skipped: topper.totalSkippedAnswer,
          score: topper.totalPoints,
        },
      },
      leaderboard: allAttempts.slice(0, 20).map((a, idx) => ({
        rank: idx + 1,
        name: (a.userId as any)?.name || 'Aspirant',
        organization: (a.userId as any)?.organization || 'SPET',
        score: a.totalPoints,
        correct: a.totalRightAnswer,
      })),
      solutions: qa.answers.map((ans) => ({
        ...ans,
        question: qMap.get(ans.questionId.toString()),
      })),
    };

    await setCache(cacheKey, payload, 180);
    return sendSuccess(res, 200, 'Report fetched', payload);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to generate report.', error.message);
  }
}

export async function updateWhyFalse(req: AuthenticatedRequest, res: Response) {
  try {
    const { qaId, questionId, whyFalse } = req.body;
    const validReasons = Object.values(WHY_FALSE) as string[];
    if (!validReasons.includes(whyFalse)) {
      return sendError(res, 400, 'Invalid whyFalse mistake reason');
    }

    const qa = await QaAttemptModel.findById(qaId);
    if (!qa) return sendError(res, 404, 'QA attempt not found');

    const ans = qa.answers.find((a) => a.questionId.toString() === String(questionId));
    if (!ans) return sendError(res, 404, 'Question not found in attempt');

    ans.whyFalse = whyFalse;
    await qa.save();
    await delCacheByPattern('report:*');
    await delCacheByPattern('mistake-map:*');

    return sendSuccess(res, 200, 'Mistake reason updated', ans);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to update mistake reason.', error.message);
  }
}

export async function getMistakeMapReport(req: AuthenticatedRequest, res: Response) {
  try {
    const { qaId } = req.params;
    const cacheKey = buildCacheKey('mistake-map:detail', { qaId });
    const cached = await getCache(cacheKey);
    if (cached) return sendSuccess(res, 200, 'Mistake map fetched (cached)', cached);

    const qa = await QaAttemptModel.findById(qaId).lean();
    if (!qa) return sendError(res, 404, 'QA attempt not found');

    const questionIds = qa.answers.map((a) => a.questionId);
    const questions = await QuestionModel.find({ _id: { $in: questionIds } }).lean();
    const qMap = new Map(questions.map((q) => [q._id.toString(), q]));

    const categories: Record<string, { total: number; subtopics: string[] }> = {};
    for (const reason of Object.values(WHY_FALSE)) {
      categories[reason] = { total: 0, subtopics: [] };
    }

    const wrongAnswers = qa.answers.filter((a) => a.isAnsweredTrue === false);
    for (const ans of wrongAnswers) {
      if (ans.whyFalse && categories[ans.whyFalse]) {
        categories[ans.whyFalse].total += 1;
        const q = qMap.get(ans.questionId.toString());
        if (q?.subTopic && !categories[ans.whyFalse].subtopics.includes(q.subTopic)) {
          categories[ans.whyFalse].subtopics.push(q.subTopic);
        }
      }
    }

    const fearDriverSkipped = qa.answers.filter((a) => a.type === Q_A_TYPE.FEAR_DRIVER_SKIP).length;

    const payload = {
      totalWrong: wrongAnswers.length,
      fearDriverSkipped,
      categories,
    };

    await setCache(cacheKey, payload, 180);
    return sendSuccess(res, 200, 'Mistake map report fetched', payload);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch mistake map report.', error.message);
  }
}

export async function listMyQaAttempts(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!.userId);
    const attempts = await QaAttemptModel.find({
      userId,
      isDeleted: false,
      status: CONTEST_STATUS.COMPLETED,
    })
      .populate('contestId')
      .sort({ createdAt: -1 })
      .lean();

    const allQIds = Array.from(
      new Set(attempts.flatMap((a) => (a.answers || []).map((ans) => String(ans.questionId))))
    ).map((id) => new mongoose.Types.ObjectId(id));

    const questionDocs =
      allQIds.length > 0 ? await QuestionModel.find({ _id: { $in: allQIds } }).lean() : [];
    const qMap = new Map(questionDocs.map((q) => [String(q._id), q]));

    const items = attempts.map((qa) => ({
      ...qa,
      questions: (qa.answers || [])
        .map((ans) => qMap.get(String(ans.questionId)))
        .filter(Boolean),
    }));

    return sendSuccess(res, 200, 'My exam attempts fetched', items);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch exam attempts.', error.message);
  }
}
