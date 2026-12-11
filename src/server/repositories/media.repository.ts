import { Types } from "mongoose";
import {
  MediaAssetModel,
  type MediaAssetDocument,
} from "@/server/db/models/media.model";
import type {
  CreateMediaAssetInput,
  MediaAssetDto,
} from "@/server/schemas/media.schema";

function toMediaAssetDto(doc: MediaAssetDocument): MediaAssetDto {
  return {
    id: doc._id.toString(),
    publicId: doc.publicId,
    url: doc.url,
    folder: doc.folder,
    mimeType: doc.mimeType,
    sizeBytes: doc.sizeBytes,
    ...(doc.originalFilename !== undefined
      ? { originalFilename: doc.originalFilename }
      : {}),
    ...(doc.width !== undefined ? { width: doc.width } : {}),
    ...(doc.height !== undefined ? { height: doc.height } : {}),
    uploadedBy: doc.uploadedBy.toString(),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const mediaRepository = {
  async list(limit = 100): Promise<MediaAssetDto[]> {
    const docs = await MediaAssetModel.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<MediaAssetDocument[]>()
      .exec();
    return docs.map(toMediaAssetDto);
  },

  async findById(id: string): Promise<MediaAssetDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await MediaAssetModel.findById(id)
      .lean<MediaAssetDocument>()
      .exec();
    return doc ? toMediaAssetDto(doc) : null;
  },

  async create(
    input: CreateMediaAssetInput & { readonly uploadedBy: string },
  ): Promise<MediaAssetDto> {
    const doc = await MediaAssetModel.findOneAndUpdate(
      { publicId: input.publicId },
      {
        $set: {
          publicId: input.publicId,
          url: input.url,
          folder: input.folder,
          mimeType: input.mimeType,
          sizeBytes: input.sizeBytes,
          ...(input.originalFilename !== undefined
            ? { originalFilename: input.originalFilename }
            : {}),
          ...(input.width !== undefined ? { width: input.width } : {}),
          ...(input.height !== undefined ? { height: input.height } : {}),
          uploadedBy: new Types.ObjectId(input.uploadedBy),
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true },
    )
      .lean<MediaAssetDocument>()
      .exec();

    if (!doc) {
      throw new Error("Não foi possível registrar o arquivo de mídia.");
    }
    return toMediaAssetDto(doc);
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await MediaAssetModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
