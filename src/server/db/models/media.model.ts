import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_UPLOAD_FOLDERS,
} from "@/server/integrations/cloudinary/image-storage";

export interface MediaAssetDocument {
  _id: Types.ObjectId;
  publicId: string;
  url: string;
  folder: (typeof ALLOWED_UPLOAD_FOLDERS)[number];
  mimeType: (typeof ALLOWED_IMAGE_MIME_TYPES)[number];
  sizeBytes: number;
  originalFilename?: string;
  width?: number;
  height?: number;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const mediaAssetSchema = new Schema<MediaAssetDocument>(
  {
    publicId: { type: String, required: true, unique: true, trim: true },
    url: { type: String, required: true, trim: true },
    folder: {
      type: String,
      enum: ALLOWED_UPLOAD_FOLDERS,
      required: true,
      default: "posts",
    },
    mimeType: {
      type: String,
      enum: ALLOWED_IMAGE_MIME_TYPES,
      required: true,
      default: "image/jpeg",
    },
    sizeBytes: { type: Number, required: true, default: 0 },
    originalFilename: { type: String, trim: true },
    width: { type: Number },
    height: { type: Number },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

mediaAssetSchema.index({ createdAt: -1 });
mediaAssetSchema.index({ folder: 1, createdAt: -1 });

export const MediaAssetModel: Model<MediaAssetDocument> =
  (mongoose.models.MediaAsset as Model<MediaAssetDocument> | undefined) ??
  mongoose.model<MediaAssetDocument>("MediaAsset", mediaAssetSchema);
