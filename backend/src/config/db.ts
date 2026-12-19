import mongoose from 'mongoose';
import { ENV } from './env';

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(ENV.MONGO_URI);
  console.log(`[MongoDB] Connected: ${ENV.MONGO_URI}`);
}
