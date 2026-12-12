import mongoose, { Schema, type Model, type Types } from "mongoose";
import { BANNER_TONES, type BannerTone } from "@/domain/enums";

export interface BannerDocument {
  _id: Types.ObjectId;
  text: string;
  href?: string;
  tone: BannerTone;
  startDate: string;
  endDate: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const bannerSchema = new Schema<BannerDocument>(
  {
    text: { type: String, required: true, trim: true },
    href: { type: String, trim: true },
    tone: { type: String, enum: BANNER_TONES, required: true, default: "info" },
    startDate: { type: String, required: true, trim: true },
    endDate: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

bannerSchema.index({ active: 1, startDate: 1, endDate: 1 });

export const BannerModel: Model<BannerDocument> =
  (mongoose.models.Banner as Model<BannerDocument> | undefined) ??
  mongoose.model<BannerDocument>("Banner", bannerSchema);

export interface LinkItemDocument {
  _id: Types.ObjectId;
  label: string;
  url: string;
  icon?: string;
  imageUrl?: string;
  imageLayout?: "icon" | "banner";
  order: number;
  startDate?: string;
  endDate?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const linkItemSchema = new Schema<LinkItemDocument>(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    icon: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    imageLayout: {
      type: String,
      enum: ["icon", "banner"],
      default: "icon",
    },
    order: { type: Number, required: true, default: 0 },
    startDate: { type: String, trim: true },
    endDate: { type: String, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

linkItemSchema.index({ active: 1, order: 1 });

if (
  mongoose.models.LinkItem &&
  (!mongoose.models.LinkItem.schema.path("imageUrl") ||
    !mongoose.models.LinkItem.schema.path("imageLayout"))
) {
  mongoose.deleteModel("LinkItem");
}

export const LinkItemModel: Model<LinkItemDocument> =
  (mongoose.models.LinkItem as Model<LinkItemDocument> | undefined) ??
  mongoose.model<LinkItemDocument>("LinkItem", linkItemSchema);
