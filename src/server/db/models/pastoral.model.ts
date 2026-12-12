import mongoose, { Schema, type Model, type Types } from "mongoose";
import { PASTORAL_KINDS, type PastoralKind } from "@/domain/enums";

export interface PastoralDocument {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  kind: PastoralKind;
  description: string;
  photoPublicId?: string;
  photoUrl?: string;
  publicContact?: string;
  contactConsent: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const pastoralSchema = new Schema<PastoralDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    kind: {
      type: String,
      enum: PASTORAL_KINDS,
      required: true,
      default: "pastoral",
    },
    description: { type: String, default: "", trim: true },
    photoPublicId: { type: String, trim: true },
    photoUrl: { type: String, trim: true },
    publicContact: { type: String, trim: true },
    contactConsent: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

if (
  mongoose.models.Pastoral &&
  !mongoose.models.Pastoral.schema.path("photoUrl")
) {
  mongoose.deleteModel("Pastoral");
}

export const PastoralModel: Model<PastoralDocument> =
  (mongoose.models.Pastoral as Model<PastoralDocument> | undefined) ??
  mongoose.model<PastoralDocument>("Pastoral", pastoralSchema);
