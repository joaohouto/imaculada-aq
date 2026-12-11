import mongoose, { Schema, type Model, type Types } from "mongoose";
import type { AlbumProvider } from "@/domain/drive-url/validate-album-url";
import { CONTENT_STATUSES, type ContentStatus } from "@/domain/enums";

export interface AlbumDocument {
  _id: Types.ObjectId;
  title: string;
  date: string;
  eventOccurrenceId?: Types.ObjectId;
  pastoralId?: Types.ObjectId;
  communityId?: Types.ObjectId;
  driveUrl: string;
  provider: AlbumProvider;
  coverPublicId?: string;
  photographers: string[];
  tags: string[];
  containsMinors: boolean;
  status: ContentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const albumSchema = new Schema<AlbumDocument>(
  {
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    eventOccurrenceId: { type: Schema.Types.ObjectId, ref: "EventOccurrence" },
    pastoralId: { type: Schema.Types.ObjectId, ref: "Pastoral" },
    communityId: { type: Schema.Types.ObjectId, ref: "Community" },
    driveUrl: { type: String, required: true, trim: true },
    provider: {
      type: String,
      enum: ["google_drive", "google_photos", "onedrive"],
      required: true,
    },
    coverPublicId: { type: String, trim: true },
    photographers: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    containsMinors: { type: Boolean, default: false },
    status: {
      type: String,
      enum: CONTENT_STATUSES,
      required: true,
      default: "published",
    },
  },
  { timestamps: true },
);

albumSchema.index({ status: 1, date: -1 });
albumSchema.index({ eventOccurrenceId: 1 });
albumSchema.index({ title: "text", tags: "text" });

export const AlbumModel: Model<AlbumDocument> =
  (mongoose.models.Album as Model<AlbumDocument> | undefined) ??
  mongoose.model<AlbumDocument>("Album", albumSchema);
