import mongoose, { Schema, type Model, type Types } from "mongoose";
import { EVENT_CATEGORIES, type EventCategory } from "@/domain/enums";

export interface EventSeriesDocument {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  category: EventCategory;
  description: string;
  pastoralId?: Types.ObjectId;
  typicalMonth?: string;
  recurring: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const eventSeriesSchema = new Schema<EventSeriesDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: EVENT_CATEGORIES,
      required: true,
      default: "parish",
    },
    description: { type: String, default: "", trim: true },
    pastoralId: { type: Schema.Types.ObjectId, ref: "Pastoral" },
    typicalMonth: { type: String, trim: true },
    recurring: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const EventSeriesModel: Model<EventSeriesDocument> =
  (mongoose.models.EventSeries as Model<EventSeriesDocument> | undefined) ??
  mongoose.model<EventSeriesDocument>("EventSeries", eventSeriesSchema);
