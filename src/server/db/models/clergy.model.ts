import mongoose, { Schema, type Model, type Types } from "mongoose";
import { CLERGY_ROLES, type ClergyRole } from "@/domain/enums";

export interface ClergyDocument {
  _id: Types.ObjectId;
  name: string;
  congregation?: string;
  photoPublicId?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

const clergySchema = new Schema<ClergyDocument>(
  {
    name: { type: String, required: true, trim: true },
    congregation: { type: String, trim: true },
    photoPublicId: { type: String, trim: true },
    bio: { type: String, trim: true },
  },
  { timestamps: true },
);

export const ClergyModel: Model<ClergyDocument> =
  (mongoose.models.Clergy as Model<ClergyDocument> | undefined) ??
  mongoose.model<ClergyDocument>("Clergy", clergySchema);

export interface ClergyAssignmentDocument {
  _id: Types.ObjectId;
  clergyId: Types.ObjectId;
  role: ClergyRole;
  startDate: string;
  endDate?: string;
  communityId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const clergyAssignmentSchema = new Schema<ClergyAssignmentDocument>(
  {
    clergyId: { type: Schema.Types.ObjectId, ref: "Clergy", required: true },
    role: { type: String, enum: CLERGY_ROLES, required: true },
    startDate: { type: String, required: true, trim: true },
    endDate: { type: String, trim: true },
    communityId: { type: Schema.Types.ObjectId, ref: "Community" },
  },
  { timestamps: true },
);

clergyAssignmentSchema.index({ role: 1, startDate: -1 });

export const ClergyAssignmentModel: Model<ClergyAssignmentDocument> =
  (mongoose.models.ClergyAssignment as
    Model<ClergyAssignmentDocument> | undefined) ??
  mongoose.model<ClergyAssignmentDocument>(
    "ClergyAssignment",
    clergyAssignmentSchema,
  );
