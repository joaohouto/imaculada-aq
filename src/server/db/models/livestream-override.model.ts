import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  LIVESTREAM_OVERRIDE_STATUSES,
  type LivestreamOverrideStatus,
} from "@/domain/enums";

export interface LivestreamOverrideDocument {
  _id: Types.ObjectId;
  slotId: Types.ObjectId;
  date: string;
  status: LivestreamOverrideStatus;
  note?: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const livestreamOverrideSchema = new Schema<LivestreamOverrideDocument>(
  {
    slotId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: LIVESTREAM_OVERRIDE_STATUSES,
      required: true,
      default: "cancelled",
    },
    note: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

livestreamOverrideSchema.index({ slotId: 1, date: 1 }, { unique: true });

export const LivestreamOverrideModel: Model<LivestreamOverrideDocument> =
  (mongoose.models.LivestreamOverride as
    Model<LivestreamOverrideDocument> | undefined) ??
  mongoose.model<LivestreamOverrideDocument>(
    "LivestreamOverride",
    livestreamOverrideSchema,
  );
