import { Types } from "mongoose";
import {
  ClergyAssignmentModel,
  ClergyModel,
  type ClergyAssignmentDocument,
  type ClergyDocument,
} from "@/server/db/models/clergy.model";
import type {
  ClergyAssignmentDto,
  ClergyDto,
  CreateClergyAssignmentInput,
  CreateClergyInput,
} from "@/server/schemas/clergy.schema";

function toClergyDto(doc: ClergyDocument): ClergyDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    ...(doc.congregation !== undefined
      ? { congregation: doc.congregation }
      : {}),
    ...(doc.photoPublicId !== undefined
      ? { photoPublicId: doc.photoPublicId }
      : {}),
    ...(doc.bio !== undefined ? { bio: doc.bio } : {}),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function toAssignmentDto(doc: ClergyAssignmentDocument): ClergyAssignmentDto {
  return {
    id: doc._id.toString(),
    clergyId: doc.clergyId.toString(),
    role: doc.role,
    startDate: doc.startDate,
    ...(doc.endDate !== undefined ? { endDate: doc.endDate } : {}),
    ...(doc.communityId !== undefined
      ? { communityId: doc.communityId.toString() }
      : {}),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const clergyRepository = {
  async listClergy(): Promise<ClergyDto[]> {
    const docs = await ClergyModel.find()
      .sort({ name: 1 })
      .lean<ClergyDocument[]>()
      .exec();
    return docs.map(toClergyDto);
  },

  async findClergyById(id: string): Promise<ClergyDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await ClergyModel.findById(id).lean<ClergyDocument>().exec();
    return doc ? toClergyDto(doc) : null;
  },

  async createClergy(input: CreateClergyInput): Promise<ClergyDto> {
    const created = await ClergyModel.create(input);
    return toClergyDto(created.toObject());
  },

  async updateClergy(
    id: string,
    input: CreateClergyInput,
  ): Promise<ClergyDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const $unset: Record<string, 1> = {};
    if (input.congregation === undefined) $unset.congregation = 1;
    if (input.photoPublicId === undefined) $unset.photoPublicId = 1;
    if (input.bio === undefined) $unset.bio = 1;

    const updated = await ClergyModel.findByIdAndUpdate(
      id,
      {
        $set: {
          name: input.name,
          ...(input.congregation !== undefined
            ? { congregation: input.congregation }
            : {}),
          ...(input.photoPublicId !== undefined
            ? { photoPublicId: input.photoPublicId }
            : {}),
          ...(input.bio !== undefined ? { bio: input.bio } : {}),
        },
        ...(Object.keys($unset).length > 0 ? { $unset } : {}),
      },
      { returnDocument: "after", runValidators: true },
    )
      .lean<ClergyDocument>()
      .exec();
    return updated ? toClergyDto(updated) : null;
  },

  async listAssignments(): Promise<ClergyAssignmentDto[]> {
    const docs = await ClergyAssignmentModel.find()
      .sort({ startDate: -1 })
      .lean<ClergyAssignmentDocument[]>()
      .exec();
    return docs.map(toAssignmentDto);
  },

  async createAssignment(
    input: CreateClergyAssignmentInput,
  ): Promise<ClergyAssignmentDto> {
    const created = await ClergyAssignmentModel.create({
      clergyId: new Types.ObjectId(input.clergyId),
      role: input.role,
      startDate: input.startDate,
      ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
      ...(input.communityId !== undefined
        ? { communityId: new Types.ObjectId(input.communityId) }
        : {}),
    });
    return toAssignmentDto(created.toObject());
  },

  async findAssignmentById(id: string): Promise<ClergyAssignmentDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await ClergyAssignmentModel.findById(id)
      .lean<ClergyAssignmentDocument>()
      .exec();
    return doc ? toAssignmentDto(doc) : null;
  },

  async deleteClergyById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    await ClergyAssignmentModel.deleteMany({
      clergyId: new Types.ObjectId(id),
    }).exec();
    const res = await ClergyModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },

  async deleteAssignmentById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await ClergyAssignmentModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
