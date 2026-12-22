import mongoose, { Schema, type Document } from 'mongoose';

export interface IQuestionLangBlock {
  title: string;
  imageUrl?: string;
  lastQuestion?: string;
  statements: Array<{ id: string; label: string; text: string; imageUrl?: string }>;
  pairColumns?: string[];
  pairRows?: string[][];
  options: Array<{ key: 'A' | 'B' | 'C' | 'D'; text: string; imageUrl?: string }>;
  answer: 'A' | 'B' | 'C' | 'D';
  solution: string;
  solutionImageUrl?: string;
}

export interface IQuestion extends Document {
  contestId?: mongoose.Types.ObjectId | null;
  categoryCode: 'UPSC' | 'GPSC';
  categoryType: 'concept' | 'aptitude' | 'random';
  subject: string;
  subTopic: string;
  questionType: 'normal' | 'statement' | 'pair' | 'normal-csat' | 'pair-csat' | 'statement-csat';
  imageUrl?: string;
  englishQuestion: IQuestionLangBlock;
  hindiQuestion?: Partial<IQuestionLangBlock>;
  gujaratiQuestion?: Partial<IQuestionLangBlock>;
  marks: number;
  negativeMarks: number;
  isDeleted: boolean;
}

const LangBlockSchema = new Schema(
  {
    title: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    lastQuestion: { type: String, default: '' },
    statements: [{ id: String, label: String, text: String, imageUrl: String }],
    pairColumns: { type: [String], default: [] },
    pairRows: { type: [[String]], default: [] },
    options: [
      {
        key: { type: String, enum: ['A', 'B', 'C', 'D'] },
        text: String,
        imageUrl: String,
      },
    ],
    answer: { type: String, enum: ['A', 'B', 'C', 'D'] },
    solution: { type: String, default: '' },
    solutionImageUrl: { type: String, default: '' },
  },
  { _id: false }
);

const QuestionSchema = new Schema<IQuestion>(
  {
    contestId: { type: Schema.Types.ObjectId, ref: 'Contest', default: null },
    categoryCode: { type: String, enum: ['UPSC', 'GPSC'], required: true },
    categoryType: {
      type: String,
      enum: ['concept', 'aptitude', 'random'],
      default: 'concept',
    },
    subject: { type: String, required: true, trim: true },
    subTopic: { type: String, required: true, trim: true },
    questionType: {
      type: String,
      enum: ['normal', 'statement', 'pair', 'normal-csat', 'pair-csat', 'statement-csat'],
      default: 'statement',
    },
    imageUrl: { type: String },
    englishQuestion: { type: LangBlockSchema, required: true },
    hindiQuestion: { type: LangBlockSchema },
    gujaratiQuestion: { type: LangBlockSchema },
    marks: { type: Number, default: 2 },
    negativeMarks: { type: Number, default: 0.66 },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const QuestionModel = mongoose.model<IQuestion>('Question', QuestionSchema);
