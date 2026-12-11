import mongoose, { Schema, type Model, type Types } from "mongoose";

export interface SiteSettingsDocument {
  _id: Types.ObjectId;
  singletonKey: string;
  officialName: string;
  aliases: string[];
  address: string;
  geo?: {
    lat: number;
    lng: number;
  };
  phone: string;
  cnpj?: string;
  whatsappUrl?: string;
  email?: string;
  socials: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  youtubeChannelId: string;
  livestream: {
    minutesBefore: number;
    minutesAfter: number;
  };
  imagePolicyVersion: string;
  defaultOgImagePublicId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingsSchema = new Schema<SiteSettingsDocument>(
  {
    singletonKey: {
      type: String,
      required: true,
      unique: true,
      default: "default",
    },
    officialName: {
      type: String,
      required: true,
      trim: true,
    },
    aliases: {
      type: [String],
      default: [],
    },
    address: {
      type: String,
      default: "",
      trim: true,
    },
    geo: {
      lat: { type: Number },
      lng: { type: Number },
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    cnpj: {
      type: String,
      default: "",
      trim: true,
    },
    whatsappUrl: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
    },
    socials: {
      instagram: { type: String, trim: true },
      facebook: { type: String, trim: true },
      youtube: { type: String, trim: true },
    },
    youtubeChannelId: {
      type: String,
      default: "",
      trim: true,
    },
    livestream: {
      minutesBefore: { type: Number, default: 15 },
      minutesAfter: { type: Number, default: 90 },
    },
    imagePolicyVersion: {
      type: String,
      default: "1.0",
      trim: true,
    },
    defaultOgImagePublicId: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

if (
  mongoose.models.SiteSettings &&
  !mongoose.models.SiteSettings.schema.path("cnpj")
) {
  mongoose.deleteModel("SiteSettings");
}

export const SiteSettingsModel: Model<SiteSettingsDocument> =
  (mongoose.models.SiteSettings as Model<SiteSettingsDocument> | undefined) ??
  mongoose.model<SiteSettingsDocument>("SiteSettings", siteSettingsSchema);
