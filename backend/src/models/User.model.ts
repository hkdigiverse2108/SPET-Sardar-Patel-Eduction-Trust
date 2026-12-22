import mongoose, { Schema, type Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  mobile?: string;
  dateOfBirth?: string;
  enrollmentNumber?: string;
  city?: string;
  organization: string;
  otrNumber?: string;
  passwordHash?: string;
  categories: string[];
  role: 'super_admin' | 'sub_admin' | 'student';
  roleTitle?: string;
  allowedModules: string[];
  referralCode?: string;
  referredByCode?: string;
  referredCount: number;
  emailVerified: boolean;
  emailVerifyTokenHash?: string;
  emailVerifyExpires?: Date;
  avatarUrl?: string;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, trim: true },
    dateOfBirth: { type: String, trim: true },
    enrollmentNumber: { type: String, unique: true, sparse: true, uppercase: true, trim: true },
    city: { type: String, trim: true },
    organization: { type: String, default: 'Sardar Patel Education Trust', trim: true },
    otrNumber: { type: String, unique: true, sparse: true, uppercase: true, trim: true },
    passwordHash: { type: String },
    categories: [{ type: String }],
    role: { type: String, enum: ['super_admin', 'sub_admin', 'student'], default: 'student' },
    roleTitle: { type: String },
    allowedModules: [{ type: String }],
    referralCode: { type: String, unique: true, sparse: true },
    referredByCode: { type: String },
    referredCount: { type: Number, default: 0 },
    emailVerified: { type: Boolean, default: true },
    emailVerifyTokenHash: { type: String },
    emailVerifyExpires: { type: Date },
    avatarUrl: { type: String },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUser>('User', UserSchema);
