import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  EVENT_OCCURRENCE_STATUSES,
  type EventOccurrenceStatus,
} from "@/domain/enums";

export interface EventOccurrenceDocument {
  _id: Types.ObjectId;
  seriesId: Types.ObjectId;
  year: number;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  status: EventOccurrenceStatus;
  program: Array<{
    dayLabel: string;
    items: string[];
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const eventOccurrenceSchema = new Schema<EventOccurrenceDocument>(
  {
    seriesId: {
      type: Schema.Types.ObjectId,
      ref: "EventSeries",
      required: true,
    },
    year: { type: Number, required: true },
    startDate: { type: String, trim: true },
    endDate: { type: String, trim: true },
    startTime: { type: String, trim: true },
    endTime: { type: String, trim: true },
    location: { type: String, trim: true },
    status: {
      type: String,
      enum: EVENT_OCCURRENCE_STATUSES,
      required: true,
      default: "to_confirm",
    },
    program: {
      type: [
        new Schema(
          {
            dayLabel: { type: String, required: true, trim: true },
            items: { type: [String], default: [] },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
  },
  { timestamps: true },
);

eventOccurrenceSchema.index({ seriesId: 1, year: 1 }, { unique: true });
eventOccurrenceSchema.index({ startDate: 1 });

export const EventOccurrenceModel: Model<EventOccurrenceDocument> =
  (mongoose.models.EventOccurrence as
    Model<EventOccurrenceDocument> | undefined) ??
  mongoose.model<EventOccurrenceDocument>(
    "EventOccurrence",
    eventOccurrenceSchema,
  );
