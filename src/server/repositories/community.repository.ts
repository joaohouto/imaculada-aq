import { Types } from "mongoose";
import { ConflictError } from "@/lib/errors";
import {
  CommunityModel,
  type CommunityDocument,
} from "@/server/db/models/community.model";
import type {
  CommunityDto,
  CreateCommunityInput,
} from "@/server/schemas/community.schema";

function toCommunityDto(doc: CommunityDocument): CommunityDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    address: doc.address,
    ...(doc.geo?.lat !== undefined && doc.geo?.lng !== undefined
      ? { geo: { lat: doc.geo.lat, lng: doc.geo.lng } }
      : {}),
    ...(doc.phone !== undefined ? { phone: doc.phone } : {}),
    ...(doc.photoPublicId !== undefined
      ? { photoPublicId: doc.photoPublicId }
      : {}),
    ...(doc.photoUrl !== undefined ? { photoUrl: doc.photoUrl } : {}),
    ...(doc.notes !== undefined ? { notes: doc.notes } : {}),
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const communityRepository = {
  async list(onlyActive = false): Promise<CommunityDto[]> {
    const query = onlyActive ? { active: true } : {};
    const docs = await CommunityModel.find(query)
      .sort({ name: 1 })
      .lean<CommunityDocument[]>()
      .exec();
    return docs.map(toCommunityDto);
  },

  async findById(id: string): Promise<CommunityDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await CommunityModel.findById(id)
      .lean<CommunityDocument>()
      .exec();
    return doc ? toCommunityDto(doc) : null;
  },

  async findBySlug(slug: string): Promise<CommunityDto | null> {
    const doc = await CommunityModel.findOne({
      slug: slug.trim().toLowerCase(),
    })
      .lean<CommunityDocument>()
      .exec();
    return doc ? toCommunityDto(doc) : null;
  },

  async upsertBySlug(input: CreateCommunityInput): Promise<CommunityDto> {
    const doc = await CommunityModel.findOneAndUpdate(
      { slug: input.slug.trim().toLowerCase() },
      {
        $set: {
          name: input.name,
          slug: input.slug.trim().toLowerCase(),
          address: input.address,
          geo: input.geo,
          phone: input.phone,
          photoPublicId: input.photoPublicId,
          photoUrl: input.photoUrl,
          notes: input.notes,
          active: input.active,
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true },
    )
      .lean<CommunityDocument>()
      .exec();

    if (!doc) {
      throw new ConflictError("Não foi possível salvar a comunidade.");
    }
    return toCommunityDto(doc);
  },

  async updateById(
    id: string,
    input: Partial<CreateCommunityInput>,
  ): Promise<CommunityDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const updated = await CommunityModel.findByIdAndUpdate(
      id,
      { $set: input },
      { returnDocument: "after", runValidators: true },
    )
      .lean<CommunityDocument>()
      .exec();
    return updated ? toCommunityDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await CommunityModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
