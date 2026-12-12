import { Types } from "mongoose";
import { AlbumModel } from "@/server/db/models/album.model";
import { LinkItemModel } from "@/server/db/models/banner-link.model";
import { ClergyModel } from "@/server/db/models/clergy.model";
import { CommunityModel } from "@/server/db/models/community.model";
import {
  MediaAssetModel,
  type MediaAssetDocument,
} from "@/server/db/models/media.model";
import { PastoralModel } from "@/server/db/models/pastoral.model";
import { PostModel } from "@/server/db/models/post.model";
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

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const mediaRepository = {
  async list(limit = 100, uploadedBy?: string): Promise<MediaAssetDto[]> {
    const query: Record<string, unknown> = {};
    if (uploadedBy) {
      if (!Types.ObjectId.isValid(uploadedBy)) return [];
      query.uploadedBy = new Types.ObjectId(uploadedBy);
    }
    const docs = await MediaAssetModel.find(query)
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

  async findUsages(asset: {
    readonly publicId: string;
    readonly url: string;
  }): Promise<string[]> {
    const candidates = [asset.url, asset.publicId].filter(
      (v) => v.trim().length > 0,
    );
    if (candidates.length === 0) return [];

    const urlRegex = new RegExp(escapeRegex(asset.url));
    const publicIdRegex = new RegExp(escapeRegex(asset.publicId));

    const [posts, albums, links, clergy, pastorals, communities] =
      await Promise.all([
        PostModel.find(
          {
            $or: [
              { coverPublicId: { $in: candidates } },
              { bodyHtml: urlRegex },
              { bodyHtml: publicIdRegex },
            ],
          },
          { title: 1 },
        )
          .lean<Array<{ title: string }>>()
          .exec(),
        AlbumModel.find({ coverPublicId: { $in: candidates } }, { title: 1 })
          .lean<Array<{ title: string }>>()
          .exec(),
        LinkItemModel.find({ imageUrl: { $in: candidates } }, { label: 1 })
          .lean<Array<{ label: string }>>()
          .exec(),
        ClergyModel.find({ photoPublicId: { $in: candidates } }, { name: 1 })
          .lean<Array<{ name: string }>>()
          .exec(),
        PastoralModel.find(
          {
            $or: [
              { photoUrl: { $in: candidates } },
              { photoPublicId: { $in: candidates } },
            ],
          },
          { name: 1 },
        )
          .lean<Array<{ name: string }>>()
          .exec(),
        CommunityModel.find(
          {
            $or: [
              { photoUrl: { $in: candidates } },
              { photoPublicId: { $in: candidates } },
            ],
          },
          { name: 1 },
        )
          .lean<Array<{ name: string }>>()
          .exec(),
      ]);

    const usages: string[] = [];
    for (const p of posts) usages.push(`Notícia: "${p.title}"`);
    for (const a of albums) usages.push(`Álbum: "${a.title}"`);
    for (const l of links) usages.push(`Linktree: "${l.label}"`);
    for (const c of clergy) usages.push(`Clero: ${c.name}`);
    for (const p of pastorals) usages.push(`Pastoral: ${p.name}`);
    for (const c of communities) usages.push(`Comunidade: ${c.name}`);
    return usages;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await MediaAssetModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
