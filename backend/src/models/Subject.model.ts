import mongoose, { Schema, type Document } from 'mongoose';

export interface ISubject extends Document {
  name: string;
  categoryCode: string;
  subTopics: string[];
  isFullLength: boolean;
  isDeleted: boolean;
}

const SubjectSchema = new Schema<ISubject>(
  {
    name: { type: String, required: true, trim: true },
    categoryCode: { type: String, default: 'BOTH', uppercase: true },
    subTopics: [{ type: String, trim: true }],
    isFullLength: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const SubjectModel = mongoose.model<ISubject>('Subject', SubjectSchema);
