import mongoose, { Schema, type Model, type Types } from "mongoose";

export interface CommunityDocument {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  address: string;
  geo?: {
    lat: number;
    lng: number;
  };
  phone?: string;
  photoPublicId?: string;
  photoUrl?: string;
  notes?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const communitySchema = new Schema<CommunityDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    address: { type: String, default: "", trim: true },
    geo: {
      lat: { type: Number },
      lng: { type: Number },
    },
    phone: { type: String, trim: true },
    photoPublicId: { type: String, trim: true },
    photoUrl: { type: String, trim: true },
    notes: { type: String, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

if (
  mongoose.models.Community &&
  !mongoose.models.Community.schema.path("photoUrl")
) {
  mongoose.deleteModel("Community");
}

export const CommunityModel: Model<CommunityDocument> =
  (mongoose.models.Community as Model<CommunityDocument> | undefined) ??
  mongoose.model<CommunityDocument>("Community", communitySchema);
