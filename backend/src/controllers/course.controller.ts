import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { CourseModel } from '../models/Course.model';
import { sendError, sendSuccess } from '../common/response';
import { containsBase64Image } from '../common/upload.helper';
import { delCacheByPattern, getCache, setCache } from '../config/redis';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

export async function listCourses(_req: Request, res: Response) {
  try {
    const cacheKey = 'courses:all';
    const cached = await getCache(cacheKey);
    if (cached) return sendSuccess(res, 200, 'Courses fetched (cached)', cached);

    const items = await CourseModel.find({ isDeleted: false }).sort({ createdAt: -1 }).lean();
    await setCache(cacheKey, items, 180);
    return sendSuccess(res, 200, 'Courses fetched', items);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to fetch courses.', error.message);
  }
}

export async function createCourse(req: Request, res: Response) {
  try {
    const { title, categoryCode, instructor, description, thumbnailUrl, thumbnailColor } = req.body;
    if (containsBase64Image(thumbnailUrl)) {
      return sendError(res, 400, 'Base64 images are not allowed. Upload via /api/upload?folder=courses.');
    }
    const course = await CourseModel.create({
      title,
      categoryCode: categoryCode || 'UPSC',
      instructor: instructor || 'SPET Faculty',
      description: description || '',
      thumbnailUrl,
      thumbnailColor: thumbnailColor || '#4f46e5',
      lectures: [],
    });
    await delCacheByPattern('courses:*');
    return sendSuccess(res, 201, 'Course created', course);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to create course.', error.message);
  }
}

export async function addLecture(req: Request, res: Response) {
  try {
    const { title, durationMinutes, videoUrl, thumbnailUrl, description } = req.body;
    if (containsBase64Image(thumbnailUrl)) {
      return sendError(res, 400, 'Base64 images are not allowed. Upload via /api/upload?folder=courses.');
    }
    const course = await CourseModel.findById(req.params.courseId);
    if (!course) return sendError(res, 404, 'Course not found');

    course.lectures.push({
      title,
      durationMinutes: Number(durationMinutes) || 30,
      videoUrl,
      thumbnailUrl,
      description: description || '',
      order: course.lectures.length + 1,
      completedByUserIds: [],
    });

    await course.save();
    await delCacheByPattern('courses:*');
    return sendSuccess(res, 201, 'Lecture added', course);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to add lecture.', error.message);
  }
}

export async function updateLecture(req: Request, res: Response) {
  try {
    const { courseId, lectureId } = req.params;
    const { title, durationMinutes, videoUrl, description } = req.body;
    const course = await CourseModel.findById(courseId);
    if (!course) return sendError(res, 404, 'Course not found');

    const lecture = course.lectures.find((l) => l._id?.toString() === lectureId);
    if (!lecture) return sendError(res, 404, 'Lecture not found');

    if (title !== undefined) lecture.title = title;
    if (durationMinutes !== undefined) lecture.durationMinutes = Number(durationMinutes) || 30;
    if (videoUrl !== undefined) lecture.videoUrl = videoUrl;
    if (description !== undefined) lecture.description = description;

    await course.save();
    await delCacheByPattern('courses:*');
    return sendSuccess(res, 200, 'Lecture updated', course);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to update lecture.', error.message);
  }
}

export async function deleteLecture(req: Request, res: Response) {
  try {
    const { courseId, lectureId } = req.params;
    const course = await CourseModel.findById(courseId);
    if (!course) return sendError(res, 404, 'Course not found');

    course.lectures = course.lectures.filter((l) => l._id?.toString() !== lectureId);
    await course.save();
    await delCacheByPattern('courses:*');
    return sendSuccess(res, 200, 'Lecture deleted', course);
  } catch (error: any) {
    return sendError(res, 500, 'Failed to delete lecture.', error.message);
  }
}

export async function toggleLectureComplete(req: AuthenticatedRequest, res: Response) {
  try {
    const { courseId, lectureId } = req.params;
    const course = await CourseModel.findById(courseId);
    if (!course) return sendError(res, 404, 'Course not found');

    const lecture = course.lectures.find((l) => l._id?.toString() === lectureId);
    if (!lecture) return sendError(res, 404, 'Lecture not found');

    const userId = new mongoose.Types.ObjectId(req.user!.userId);
    const idx = lecture.completedByUserIds.findIndex((id) => id.toString() === userId.toString());
    if (idx >= 0) {
      lecture.completedByUserIds.splice(idx, 1);
    } else {
      lecture.completedByUserIds.push(userId);
    }

    await course.save();
    await delCacheByPattern('courses:*');
    return sendSuccess(res, 200, 'Lecture progress updated', {
      lectureId,
      isCompleted: idx < 0,
    });
  } catch (error: any) {
    return sendError(res, 500, 'Failed to update lecture progress.', error.message);
  }
}
