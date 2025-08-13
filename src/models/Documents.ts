import { Schema, model, Document } from "mongoose";
import multer from "multer";

export interface ImageDocument extends Document {
  ref_id: string;
  filename: string;
  mimetype: string;
  size: number;
  data: Buffer;
  uploadedAt: Date;
}

const imageSchema = new Schema<ImageDocument>({
  ref_id: { type: String, required: true }, // Reference to another document
  filename: { type: String, required: true },
  mimetype: { type: String, required: false },
  size: { type: Number, required: false },
  data: { type: Buffer, required: false },
  uploadedAt: { type: Date, default: Date.now },
});

export const Image = model<ImageDocument>("Image", imageSchema);
