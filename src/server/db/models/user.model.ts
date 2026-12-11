import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  USER_ROLES,
  USER_STATUSES,
  type UserRole,
  type UserStatus,
} from "@/domain/enums";

export interface UserDocument {
  _id: Types.ObjectId;
  email: string;
  name: string;
  role: UserRole;
  pastoralIds: Types.ObjectId[];
  status: UserStatus;
  googleSub?: string;
  avatarUrl?: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      required: true,
    },
    pastoralIds: {
      type: [Schema.Types.ObjectId],
      default: [],
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      required: true,
      default: "invited",
    },
    googleSub: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    avatarUrl: {
      type: String,
      trim: true,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

if (mongoose.models.User && !mongoose.models.User.schema.path("avatarUrl")) {
  mongoose.deleteModel("User");
}

export const UserModel: Model<UserDocument> =
  (mongoose.models.User as Model<UserDocument> | undefined) ??
  mongoose.model<UserDocument>("User", userSchema);
