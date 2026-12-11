import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  SCHEDULE_ENTRY_TYPES,
  SCHEDULE_TAGS,
  type ScheduleEntryType,
  type ScheduleTag,
} from "@/domain/enums";

export interface TimeSlotSubdocument {
  _id: Types.ObjectId;
  start: string;
  end?: string;
  label?: string;
  broadcastPlanned: boolean;
}

export interface ScheduleEntryDocument {
  _id: Types.ObjectId;
  type: ScheduleEntryType;
  weekday: number;
  communityId: Types.ObjectId;
  slots: TimeSlotSubdocument[];
  tags: ScheduleTag[];
  locationNote?: string;
  note?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const timeSlotSchema = new Schema<TimeSlotSubdocument>(
  {
    start: { type: String, required: true, trim: true },
    end: { type: String, trim: true },
    label: { type: String, trim: true },
    broadcastPlanned: { type: Boolean, default: false },
  },
  { _id: true },
);

const scheduleEntrySchema = new Schema<ScheduleEntryDocument>(
  {
    type: {
      type: String,
      enum: SCHEDULE_ENTRY_TYPES,
      required: true,
    },
    weekday: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    communityId: {
      type: Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },
    slots: {
      type: [timeSlotSchema],
      required: true,
    },
    tags: {
      type: [String],
      enum: SCHEDULE_TAGS,
      default: [],
    },
    locationNote: { type: String, trim: true },
    note: { type: String, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

scheduleEntrySchema.index({ active: 1, weekday: 1 });

export const ScheduleEntryModel: Model<ScheduleEntryDocument> =
  (mongoose.models.ScheduleEntry as Model<ScheduleEntryDocument> | undefined) ??
  mongoose.model<ScheduleEntryDocument>("ScheduleEntry", scheduleEntrySchema);
