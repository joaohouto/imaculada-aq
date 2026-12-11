import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  SCHEDULE_ENTRY_TYPES,
  SCHEDULE_EXCEPTION_MODES,
  SCHEDULE_TAGS,
  type ScheduleEntryType,
  type ScheduleExceptionMode,
  type ScheduleTag,
} from "@/domain/enums";
import {
  timeSlotSchema,
  type TimeSlotSubdocument,
} from "./schedule-entry.model";

export interface ExceptionItemSubdocument {
  type: ScheduleEntryType;
  communityId?: Types.ObjectId;
  weekdays: number[];
  slots: TimeSlotSubdocument[];
  tags: ScheduleTag[];
  note?: string;
}

export interface ScheduleExceptionDocument {
  _id: Types.ObjectId;
  title: string;
  startDate: string;
  endDate: string;
  mode: ScheduleExceptionMode;
  scope: {
    types: ScheduleEntryType[];
    communityId?: Types.ObjectId;
  };
  items: ExceptionItemSubdocument[];
  note?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const exceptionItemSchema = new Schema<ExceptionItemSubdocument>(
  {
    type: {
      type: String,
      enum: SCHEDULE_ENTRY_TYPES,
      required: true,
    },
    communityId: {
      type: Schema.Types.ObjectId,
      ref: "Community",
    },
    weekdays: {
      type: [Number],
      default: [],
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
    note: { type: String, trim: true },
  },
  { _id: false },
);

const scheduleExceptionSchema = new Schema<ScheduleExceptionDocument>(
  {
    title: { type: String, required: true, trim: true },
    startDate: { type: String, required: true, trim: true },
    endDate: { type: String, required: true, trim: true },
    mode: {
      type: String,
      enum: SCHEDULE_EXCEPTION_MODES,
      required: true,
    },
    scope: {
      types: {
        type: [String],
        enum: SCHEDULE_ENTRY_TYPES,
        default: [],
      },
      communityId: {
        type: Schema.Types.ObjectId,
        ref: "Community",
      },
    },
    items: {
      type: [exceptionItemSchema],
      default: [],
    },
    note: { type: String, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

scheduleExceptionSchema.index({ active: 1, startDate: 1, endDate: 1 });

export const ScheduleExceptionModel: Model<ScheduleExceptionDocument> =
  (mongoose.models.ScheduleException as
    Model<ScheduleExceptionDocument> | undefined) ??
  mongoose.model<ScheduleExceptionDocument>(
    "ScheduleException",
    scheduleExceptionSchema,
  );
