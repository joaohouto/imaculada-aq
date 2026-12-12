import { Types } from "mongoose";
import { ConflictError } from "@/lib/errors";
import {
  PastoralModel,
  type PastoralDocument,
} from "@/server/db/models/pastoral.model";
import type {
  CreatePastoralInput,
  PastoralDto,
  UpdatePastoralInput,
} from "@/server/schemas/pastoral.schema";

function toPastoralDto(doc: PastoralDocument): PastoralDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    kind: doc.kind,
    description: doc.description,
    ...(doc.photoPublicId !== undefined
      ? { photoPublicId: doc.photoPublicId }
      : {}),
    ...(doc.photoUrl !== undefined ? { photoUrl: doc.photoUrl } : {}),
    ...(doc.publicContact !== undefined
      ? { publicContact: doc.publicContact }
      : {}),
    contactConsent: doc.contactConsent,
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const pastoralRepository = {
  async list(onlyActive = false): Promise<PastoralDto[]> {
    const query = onlyActive ? { active: true } : {};
    const docs = await PastoralModel.find(query)
      .sort({ name: 1 })
      .lean<PastoralDocument[]>()
      .exec();
    return docs.map(toPastoralDto);
  },

  async findById(id: string): Promise<PastoralDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await PastoralModel.findById(id)
      .lean<PastoralDocument>()
      .exec();
    return doc ? toPastoralDto(doc) : null;
  },

  async findBySlug(slug: string): Promise<PastoralDto | null> {
    const doc = await PastoralModel.findOne({
      slug: slug.trim().toLowerCase(),
      active: true,
    })
      .lean<PastoralDocument>()
      .exec();
    return doc ? toPastoralDto(doc) : null;
  },

  async create(
    input: CreatePastoralInput & { readonly slug: string },
  ): Promise<PastoralDto> {
    try {
      const created = await PastoralModel.create({
        ...input,
        slug: input.slug,
      });
      return toPastoralDto(created.toObject());
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: number }).code === 11000
      ) {
        throw new ConflictError("Já existe uma pastoral com este slug.");
      }
      throw error;
    }
  },

  async update(
    id: string,
    input: UpdatePastoralInput,
  ): Promise<PastoralDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const updated = await PastoralModel.findByIdAndUpdate(
      id,
      { $set: input },
      { returnDocument: "after", runValidators: true },
    )
      .lean<PastoralDocument>()
      .exec();
    return updated ? toPastoralDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await PastoralModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
