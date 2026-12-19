import mongoose, { Schema, type Document } from 'mongoose';

export interface IQaAnswerItem {
  questionId: mongoose.Types.ObjectId;
  type: '100%Sure' | 'logicPlay' | 'intuitionHit' | 'blindFire' | 'skip' | 'fearDriverSkip';
  answer: 'A' | 'B' | 'C' | 'D' | null;
  rightAnswer: 'A' | 'B' | 'C' | 'D' | null;
  is2XStack: boolean;
  eliminateOption: number;
  eliminateOptionA: boolean;
  eliminateOptionB: boolean;
  eliminateOptionC: boolean;
  eliminateOptionD: boolean;
  statementMarks: Record<string, 'true' | 'false' | null>;
  whyFalse:
    | 'sillyMistake'
    | 'conceptMistake'
    | 'revisionLacking'
    | 'outOfMaterial'
    | 'currentAffairNotRead'
    | null;
  isAnsweredTrue: boolean | null;
  timeSpentSeconds: number;
}

export interface IQaAttempt extends Document {
  userId: mongoose.Types.ObjectId;
  contestId: mongoose.Types.ObjectId;
  categoryCode: 'UPSC' | 'GPSC';
  isMixedSubject: boolean;
  totalPoints: number;
  maxPoints: number;
  totalRightAnswer: number;
  totalWrongAnswer: number;
  totalSkippedAnswer: number;
  positiveMarks: number;
  negativeMarks: number;
  stackNumber: number;
  totalTimeSeconds: number;
  isPlayed: boolean;
  isPractice: boolean;
  attemptNumber: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  answers: IQaAnswerItem[];
  isDeleted: boolean;
}

const QaAnswerSchema = new Schema<IQaAnswerItem>(
  {
    questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
    type: {
      type: String,
      enum: ['100%Sure', 'logicPlay', 'intuitionHit', 'blindFire', 'skip', 'fearDriverSkip'],
      default: 'skip',
    },
    answer: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
    rightAnswer: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
    is2XStack: { type: Boolean, default: false },
    eliminateOption: { type: Number, default: 0 },
    eliminateOptionA: { type: Boolean, default: false },
    eliminateOptionB: { type: Boolean, default: false },
    eliminateOptionC: { type: Boolean, default: false },
    eliminateOptionD: { type: Boolean, default: false },
    statementMarks: { type: Schema.Types.Mixed, default: {} },
    whyFalse: {
      type: String,
      enum: [
        'sillyMistake',
        'conceptMistake',
        'revisionLacking',
        'outOfMaterial',
        'currentAffairNotRead',
        null,
      ],
      default: null,
    },
    isAnsweredTrue: { type: Boolean, default: null },
    timeSpentSeconds: { type: Number, default: 0 },
  },
  { _id: false }
);

const QaAttemptSchema = new Schema<IQaAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    contestId: { type: Schema.Types.ObjectId, ref: 'Contest', required: true },
    categoryCode: { type: String, enum: ['UPSC', 'GPSC'], default: 'UPSC' },
    isMixedSubject: { type: Boolean, default: true },
    totalPoints: { type: Number, default: 0 },
    maxPoints: { type: Number, default: 0 },
    totalRightAnswer: { type: Number, default: 0 },
    totalWrongAnswer: { type: Number, default: 0 },
    totalSkippedAnswer: { type: Number, default: 0 },
    positiveMarks: { type: Number, default: 2 },
    negativeMarks: { type: Number, default: 0.66 },
    stackNumber: { type: Number, default: 5 },
    totalTimeSeconds: { type: Number, default: 0 },
    isPlayed: { type: Boolean, default: false },
    isPractice: { type: Boolean, default: false },
    attemptNumber: { type: Number, default: 1 },
    status: { type: String, enum: ['upcoming', 'ongoing', 'completed'], default: 'ongoing' },
    answers: [QaAnswerSchema],
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const QaAttemptModel = mongoose.model<IQaAttempt>('QaAttempt', QaAttemptSchema);
