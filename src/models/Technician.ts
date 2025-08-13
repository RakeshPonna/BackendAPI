import { Schema, model, Document, Types } from "mongoose";

export interface TechnicianDocument extends Document {
  user: Types.ObjectId;
  id: string;
  role: string;
  name: string;
  email: string;
  phone: string;
  experience: number;
  district: string;
  mandal: string;
  village: string;
  pinCode: string;
  shopDetails: {
    name: string;
    address: string;
  };
  bankDetails: {
    accountNumber: string;
    IFSCCode: string;
    bankName: string;
  };
  aadharNumber: string;
  panNumber: string;
  agentId: string;
  agentIdRef: string;
  approved: boolean;
  isActive: boolean;
  skills?: string[];
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const technicianSchema = new Schema<TechnicianDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    id: { type: String, unique: true, index: true },
    role: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    phone: { type: String, unique: true, sparse: true, index: true },
    experience: { type: Number },
    district: { type: String },
    mandal: { type: String },
    village: { type: String },
    pinCode: { type: String },
    shopDetails: {
      name: { type: String },
      address: { type: String },
    },
    bankDetails: {
      accountNumber: { type: String },
      IFSCCode: { type: String },
      bankName: { type: String },
    },
    aadharNumber: { type: String },
    panNumber: { type: String },
    agentId: { type: String },
    agentIdRef: { type: String },
    approved: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    skills: [{ type: String }],
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

export const Technician = model<TechnicianDocument>(
  "Technician",
  technicianSchema
);
