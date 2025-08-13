import { Schema, model, Document } from 'mongoose';

export type UserRole = 'admin' | 'agent' | 'customer' | 'technician';

export interface UserDocument extends Document {
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, enum: ['admin', 'agent', 'customer', 'technician'], default: 'customer', index: true }
  },
  { timestamps: true }
);

export const User = model<UserDocument>('User', userSchema);
