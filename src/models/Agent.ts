import { Schema, model, Document, Types } from "mongoose";

export interface AgentDocument extends Document {
  // From original AgentDocument
  user: Types.ObjectId;
  name: string;
  phone: string;
  role: string;
  email: string;
  isAdmin: boolean;
  isActive: boolean;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  identityPhotos: {
    front: string;
    back: string;
  };
  agentId: string;
  aadharNumber: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

const agentSchema = new Schema<AgentDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true, index: true },
    role: { type: String, required: true }, // e.g., 'agent'
    email: { type: String, required: true, unique: true, index: true },
    isAdmin: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    location: {
      latitude: { type: Number },
      longitude: { type: Number },
      address: { type: String },
    },
    identityPhotos: {
      front: { type: String },
      back: { type: String },
    },
    agentId: { type: String, unique: true, index: true },
    aadharNumber: { type: String },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

export const Agent = model<AgentDocument>("Agent", agentSchema);
