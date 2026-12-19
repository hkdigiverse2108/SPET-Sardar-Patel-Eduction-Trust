import mongoose, { Schema, type Document } from 'mongoose';

export interface ILecture {
  _id?: mongoose.Types.ObjectId;
  title: string;
  durationMinutes: number;
  videoUrl: string;
  thumbnailUrl?: string;
  description: string;
  order: number;
  completedByUserIds: mongoose.Types.ObjectId[];
}

export interface ICourse extends Document {
  title: string;
  categoryCode: 'UPSC' | 'GPSC';
  instructor: string;
  description: string;
  thumbnailUrl?: string;
  thumbnailColor: string;
  lectures: ILecture[];
  isDeleted: boolean;
}

const LectureSchema = new Schema<ILecture>({
  title: { type: String, required: true, trim: true },
  durationMinutes: { type: Number, default: 30 },
  videoUrl: { type: String, required: true },
  thumbnailUrl: { type: String },
  description: { type: String, default: '' },
  order: { type: Number, default: 1 },
  completedByUserIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
});

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    categoryCode: { type: String, enum: ['UPSC', 'GPSC'], default: 'UPSC' },
    instructor: { type: String, default: 'SPET Faculty' },
    description: { type: String, default: '' },
    thumbnailUrl: { type: String },
    thumbnailColor: { type: String, default: '#4f46e5' },
    lectures: [LectureSchema],
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CourseModel = mongoose.model<ICourse>('Course', CourseSchema);
