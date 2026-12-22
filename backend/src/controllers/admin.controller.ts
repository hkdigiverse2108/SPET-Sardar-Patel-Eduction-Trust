import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { CategoryModel } from '../models/Category.model';
import { SubjectModel } from '../models/Subject.model';
import { UserModel } from '../models/User.model';
import { ContestModel } from '../models/Contest.model';
import { CourseModel } from '../models/Course.model';
import { QaAttemptModel } from '../models/QaAttempt.model';
import { ROLE_TYPES } from '../common/constants';
import { sendError, sendSuccess } from '../common/response';
import { buildCacheKey, delCacheByPattern, getCache, setCache } from '../config/redis';
import { containsBase64Image } from '../common/upload.helper';

export async function getDashboardOverview(req: Request, res: Response) {
  try {
    const org = (req.query.organization as string) || 'ALL';
    const cacheKey = buildCacheKey('admin:dashboard', { org });
    const cached = await getCache(cacheKey);
    if (cached) return sendSuccess(res, 200, 'Dashboard overview (cached)', cached);

    const studentFilter: any = { role: ROLE_TYPES.STUDENT, isDeleted: false };
    if (org !== 'ALL') studentFilter.organization = org;

    const [students, contestsCount, coursesCount, attemptsCount] = await Promise.all([
      UserModel.find(studentFilter).select('categories organization createdAt').lean(),
      ContestModel.countDocuments({ isDeleted: false }),
      CourseModel.countDocuments({ isDeleted: false }),
      QaAttemptModel.countDocuments({ isDeleted: false, isPlayed: true }),
    ]);

    const upscCount = students.filter((s) => s.categories?.includes('UPSC')).length;
    const gpscCount = students.filter((s) => s.categories?.includes('GPSC')).length;
    const bothCount = students.filter(
      (s) => s.categories?.includes('UPSC') && s.categories?.includes('GPSC')
    ).length;

    const payload = {
      totalStudents: students.length,
      upscCount,
      gpscCount,
      bothCount,
      contestsCount,
      coursesCount,
      totalTestsParticipated: attemptsCount,
      billingRatePerStudent: 25,
      estimatedMonthlySubtotal: students.length * 25,
    };

    await setCache(cacheKey, payload, 120);
    return sendSuccess(res, 200, 'Dashboard overview fetched', payload);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch dashboard overview.', error.message);
  }
}

export async function listStudents(req: Request, res: Response) {
  try {
    const { search = '', category = 'ALL', organization = 'ALL', page = '1', limit = '20' } = req.query;
    const filter: any = { role: ROLE_TYPES.STUDENT, isDeleted: false };
    if (category !== 'ALL') filter.categories = category;
    if (organization !== 'ALL') filter.organization = organization;
    if (search) {
      const rx = new RegExp(String(search), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { otrNumber: rx }, { city: rx }];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Number(limit));
    const [items, total] = await Promise.all([
      UserModel.find(filter)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      UserModel.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Students fetched', {
      items,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch students.', error.message);
  }
}

export async function deleteStudent(req: Request, res: Response) {
  try {
    const student = await UserModel.findOneAndUpdate(
      { _id: req.params.id, role: ROLE_TYPES.STUDENT, isDeleted: false },
      { isDeleted: true, isActive: false },
      { new: true }
    );
    if (!student) return sendError(res, 404, 'Student not found');
    await delCacheByPattern('admin:dashboard:*');
    return sendSuccess(res, 200, 'Student removed', { id: req.params.id });
  } catch (error: any) {
    return sendError(res, 500, 'Failed to remove student.', error.message);
  }
}

export async function listCategories(_req: Request, res: Response) {
  try {
    const cacheKey = 'admin:categories:all';
    const cached = await getCache(cacheKey);
    if (cached) return sendSuccess(res, 200, 'Categories fetched (cached)', cached);

    const items = await CategoryModel.find({ isDeleted: false }).sort({ createdAt: 1 }).lean();
    await setCache(cacheKey, items, 300);
    return sendSuccess(res, 200, 'Categories fetched', items);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch categories.', error.message);
  }
}

export async function createCategory(req: Request, res: Response) {
  try {
    const { name, code, languages, iconUrl } = req.body;
    if (containsBase64Image(iconUrl)) {
      return sendError(res, 400, 'Base64 images are not allowed. Upload via /api/upload?folder=categories.');
    }
    const cat = await CategoryModel.create({
      name,
      code: String(code).toUpperCase(),
      languages: languages || ['en'],
      iconUrl,
      isActive: true,
    });
    await delCacheByPattern('admin:categories:*');
    return sendSuccess(res, 201, 'Category created', cat);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to create category.', error.message);
  }
}

export async function toggleCategory(req: Request, res: Response) {
  try {
    const cat = await CategoryModel.findById(req.params.id);
    if (!cat) return sendError(res, 404, 'Category not found');
    cat.isActive = !cat.isActive;
    await cat.save();
    await delCacheByPattern('admin:categories:*');
    return sendSuccess(res, 200, 'Category toggled', cat);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to toggle category.', error.message);
  }
}

export async function listSubjects(_req: Request, res: Response) {
  try {
    const cacheKey = 'admin:subjects:all';
    const cached = await getCache(cacheKey);
    if (cached) return sendSuccess(res, 200, 'Subjects fetched (cached)', cached);

    const items = await SubjectModel.find({ isDeleted: false }).sort({ createdAt: 1 }).lean();
    await setCache(cacheKey, items, 300);
    return sendSuccess(res, 200, 'Subjects fetched', items);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch subjects.', error.message);
  }
}

export async function createSubject(req: Request, res: Response) {
  try {
    const { name, categoryCode, subTopics, isFullLength } = req.body;
    const sub = await SubjectModel.create({
      name,
      categoryCode: categoryCode || 'BOTH',
      subTopics: Array.isArray(subTopics) ? subTopics : [],
      isFullLength: Boolean(isFullLength),
    });
    await delCacheByPattern('admin:subjects:*');
    return sendSuccess(res, 201, 'Subject created', sub);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to create subject.', error.message);
  }
}

export async function listSubAdmins(_req: Request, res: Response) {
  try {
    const items = await UserModel.find({
      role: ROLE_TYPES.SUB_ADMIN,
      isDeleted: false,
    })
      .select('-passwordHash')
      .lean();
    return sendSuccess(res, 200, 'Sub-admins fetched', items);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch sub-admins.', error.message);
  }
}

export async function createSubAdmin(req: Request, res: Response) {
  try {
    const { name, email, password, roleTitle, allowedModules } = req.body;
    if (!name || !email || !password) {
      return sendError(res, 400, 'Name, email, and password are required.');
    }
    if (String(password).length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters.');
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await UserModel.findOne({ email: normalizedEmail });
    if (existing) {
      return sendError(res, 409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const created = await UserModel.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: ROLE_TYPES.SUB_ADMIN,
      roleTitle: String(roleTitle || 'Sub-Admin').trim(),
      organization: 'Sardar Patel Education Trust',
      allowedModules: Array.isArray(allowedModules) ? allowedModules : ['dashboard'],
    });

    const safeUser = await UserModel.findById(created._id).select('-passwordHash').lean();
    return sendSuccess(res, 201, 'Sub-admin created successfully.', safeUser);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to create sub-admin.', error.message);
  }
}

export async function updateSubAdminPermissions(req: Request, res: Response) {
  try {
    const { allowedModules } = req.body;
    const updated = await UserModel.findByIdAndUpdate(
      req.params.id,
      { allowedModules: Array.isArray(allowedModules) ? allowedModules : [] },
      { new: true }
    ).select('-passwordHash');
    if (!updated) return sendError(res, 404, 'Sub-admin not found');
    return sendSuccess(res, 200, 'Permissions updated', updated);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to update permissions.', error.message);
  }
}
