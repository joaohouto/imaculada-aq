import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  CONTENT_STATUSES,
  POST_CATEGORIES,
  type ContentStatus,
  type PostCategory,
} from "@/domain/enums";

export interface PostDocument {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  summary: string;
  bodyHtml: string;
  coverPublicId?: string;
  coverAlt?: string;
  category: PostCategory;
  pastoralId?: Types.ObjectId;
  authorId: Types.ObjectId;
  status: ContentStatus;
  publishedAt?: Date;
  pinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<PostDocument>(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    summary: { type: String, required: true, trim: true },
    bodyHtml: { type: String, required: true },
    coverPublicId: { type: String, trim: true },
    coverAlt: { type: String, trim: true },
    category: {
      type: String,
      enum: POST_CATEGORIES,
      required: true,
      default: "news",
    },
    pastoralId: { type: Schema.Types.ObjectId, ref: "Pastoral" },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: CONTENT_STATUSES,
      required: true,
      default: "draft",
    },
    publishedAt: { type: Date },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true },
);

postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ pastoralId: 1 });

export const PostModel: Model<PostDocument> =
  (mongoose.models.Post as Model<PostDocument> | undefined) ??
  mongoose.model<PostDocument>("Post", postSchema);
