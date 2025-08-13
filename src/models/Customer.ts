import { Schema, model, Document, Types } from "mongoose";

export interface CustomerDocument extends Document {
  user: Types.ObjectId;
  id: string;
  role: string;
  name: string;
  email: string;
  phone: string;
  aadharNumber: string;
  district: string;
  mandal: string;
  village: string;
  pincode: string;
  boreDepth: string;
  price: number;
  motorAge: string;
  agentId: string;
  agentIdRef: string;
  motorType: "Submersible" | "Open Well" | "Other";
  motorPower: "1 HP" | "5 HP";
  boreUsage: "Farmer" | "Home" | "Commercial";
  motorInstallationYear: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  certificate: string;
  customerId: string;
  paymentId: string;
  paymentIdRef: string;
  motorPhotos: string[];
  createdAt: Date;
  updatedAt: Date;
  timeStamp: number;
  isActive: boolean;
  registrationNumber: string;
}

const customerSchema = new Schema<CustomerDocument>(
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
    email: { type: String, required: false, index: true },
    phone: { type: String, unique: true, sparse: true, index: true },
    aadharNumber: { type: String },
    district: { type: String },
    mandal: { type: String },
    village: { type: String },
    pincode: { type: String },
    boreDepth: { type: String },
    price: { type: Number },
    motorAge: { type: String },
    agentId: { type: String },
    agentIdRef: { type: String },
    motorType: {
      type: String,
      enum: ["Submersible", "Open Well", "Other"],
    },
    motorPower: { type: String, enum: ["1 HP", "5 HP"] },
    boreUsage: {
      type: String,
      enum: ["Farmer", "Home", "Commercial"],
    },
    motorInstallationYear: { type: String },
    location: {
      latitude: { type: Number },
      longitude: { type: Number },
      address: { type: String },
    },
    certificate: { type: String },
    customerId: { type: String },
    paymentId: { type: String },
    paymentIdRef: { type: String },
    motorPhotos: [{ type: String }],
    timeStamp: { type: Number },
    isActive: { type: Boolean, default: true },
    registrationNumber: { type: String },
  },
  { timestamps: true }
);

export const Customer = model<CustomerDocument>("Customer", customerSchema);
