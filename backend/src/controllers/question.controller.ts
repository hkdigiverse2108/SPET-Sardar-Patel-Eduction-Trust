import type { Request, Response } from 'express';
import { QuestionModel } from '../models/Question.model';
import { sendError, sendSuccess } from '../common/response';
import { containsBase64Image } from '../common/upload.helper';
import { buildCacheKey, delCacheByPattern, getCache, setCache } from '../config/redis';

export async function listQuestions(req: Request, res: Response) {
  try {
    const { subject, categoryCode, search = '' } = req.query;
    const cacheKey = buildCacheKey('questions:list', { subject, categoryCode, search });
    const cached = await getCache(cacheKey);
    if (cached) return sendSuccess(res, 200, 'Questions fetched (cached)', cached);

    const filter: any = { isDeleted: false };
    if (subject) filter.subject = subject;
    if (categoryCode) filter.categoryCode = categoryCode;
    if (search) {
      const rx = new RegExp(String(search), 'i');
      filter.$or = [{ 'englishQuestion.title': rx }, { subject: rx }, { subTopic: rx }];
    }

    const items = await QuestionModel.find(filter).sort({ createdAt: -1 }).lean();
    await setCache(cacheKey, items, 180);
    return sendSuccess(res, 200, 'Questions fetched', items);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch questions.', error.message);
  }
}

export async function createQuestion(req: Request, res: Response) {
  try {
    const { imageUrl } = req.body;
    if (containsBase64Image(imageUrl)) {
      return sendError(
        res,
        400,
        'Base64 images are not allowed. Upload images via /api/upload?folder=questions.'
      );
    }

    const q = await QuestionModel.create(req.body);
    await delCacheByPattern('questions:*');
    return sendSuccess(res, 201, 'Question created', q);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to create question.', error.message);
  }
}

export async function updateQuestion(req: Request, res: Response) {
  try {
    const { imageUrl } = req.body;
    if (containsBase64Image(imageUrl)) {
      return sendError(
        res,
        400,
        'Base64 images are not allowed. Upload images via /api/upload?folder=questions.'
      );
    }

    const q = await QuestionModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!q || q.isDeleted) return sendError(res, 404, 'Question not found');
    await delCacheByPattern('questions:*');
    return sendSuccess(res, 200, 'Question updated', q);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to update question.', error.message);
  }
}

export async function deleteQuestion(req: Request, res: Response) {
  try {
    const q = await QuestionModel.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );
    if (!q) return sendError(res, 404, 'Question not found');
    await delCacheByPattern('questions:*');
    return sendSuccess(res, 200, 'Question deleted', { id: req.params.id });
  } catch (error: any) {
    return sendError(res, 500, 'Failed to delete question.', error.message);
  }
}

export async function aiParseQuestion(req: Request, res: Response) {
  try {
    const { rawText = '', categoryCode = 'UPSC' } = req.body;
    const lines = String(rawText)
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const title = lines[0] || '';
    const statementLines = lines.filter((l) => /^(\d+\.|Statement|Pair)/i.test(l));
    const optionLines = lines.filter((l) => /^[A-Da-d][).:]/.test(l));
    const questionType = lines.some((l) => /pair/i.test(l))
      ? 'pair'
      : statementLines.length > 0
      ? 'statement'
      : 'normal';

    const lower = String(rawText).toLowerCase();
    let subject = 'Indian Polity';
    let subTopic = 'Preamble';
    if (lower.includes('repo') || lower.includes('gdp') || lower.includes('rbi')) {
      subject = 'Indian Economy';
      subTopic = 'Monetary Policy';
    } else if (lower.includes('gujarat') || lower.includes('patan') || lower.includes('vav')) {
      subject = 'Gujarat Heritage & Culture';
      subTopic = 'Architecture & Stepwells';
    } else if (lower.includes('monsoon') || lower.includes('river')) {
      subject = 'Geography';
      subTopic = 'Indian Monsoon';
    }

    return sendSuccess(res, 200, 'Question parsed', {
      categoryCode,
      subject,
      subTopic,
      questionType,
      title,
      statements: statementLines.map((s, idx) => ({
        id: `s${idx + 1}`,
        label: questionType === 'pair' ? `Pair ${idx + 1}` : `Statement ${idx + 1}`,
        text: s.replace(/^(\d+\.|Statement\s*\d+[:.]?|Pair\s*\d+[:.]?)\s*/i, ''),
      })),
      options: optionLines.slice(0, 4).map((o, idx) => ({
        key: (['A', 'B', 'C', 'D'] as const)[idx],
        text: o.replace(/^[A-Da-d][).:]\s*/, ''),
      })),
    });
  } catch (error: any) {
    return sendError(res, 500, 'Failed to parse question.', error.message);
  }
}
