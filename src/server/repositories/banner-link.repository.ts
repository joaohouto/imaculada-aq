import { Types } from "mongoose";
import {
  BannerModel,
  LinkItemModel,
  type BannerDocument,
  type LinkItemDocument,
} from "@/server/db/models/banner-link.model";
import type {
  BannerDto,
  CreateBannerInput,
  CreateLinkItemInput,
  LinkItemDto,
} from "@/server/schemas/banner-link.schema";

function toBannerDto(doc: BannerDocument): BannerDto {
  return {
    id: doc._id.toString(),
    text: doc.text,
    ...(doc.href !== undefined ? { href: doc.href } : {}),
    tone: doc.tone,
    startDate: doc.startDate,
    endDate: doc.endDate,
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function toLinkItemDto(doc: LinkItemDocument): LinkItemDto {
  return {
    id: doc._id.toString(),
    label: doc.label,
    url: doc.url,
    ...(doc.icon !== undefined ? { icon: doc.icon } : {}),
    ...(doc.imageUrl !== undefined ? { imageUrl: doc.imageUrl } : {}),
    imageLayout: doc.imageLayout === "banner" ? "banner" : "icon",
    order: doc.order,
    ...(doc.startDate !== undefined ? { startDate: doc.startDate } : {}),
    ...(doc.endDate !== undefined ? { endDate: doc.endDate } : {}),
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const bannerRepository = {
  async list(onlyActive = false): Promise<BannerDto[]> {
    const query = onlyActive ? { active: true } : {};
    const docs = await BannerModel.find(query)
      .sort({ createdAt: -1 })
      .lean<BannerDocument[]>()
      .exec();
    return docs.map(toBannerDto);
  },

  async listActiveOnDate(todayCivil: string): Promise<BannerDto[]> {
    const docs = await BannerModel.find({
      active: true,
      startDate: { $lte: todayCivil },
      endDate: { $gte: todayCivil },
    })
      .sort({ tone: 1, createdAt: -1 })
      .lean<BannerDocument[]>()
      .exec();
    return docs.map(toBannerDto);
  },

  async create(input: CreateBannerInput): Promise<BannerDto> {
    const created = await BannerModel.create(input);
    return toBannerDto(created.toObject());
  },

  async update(
    id: string,
    input: CreateBannerInput,
  ): Promise<BannerDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const $unset: Record<string, 1> = {};
    if (input.href === undefined) $unset.href = 1;
    const updated = await BannerModel.findByIdAndUpdate(
      id,
      {
        $set: {
          text: input.text,
          ...(input.href !== undefined ? { href: input.href } : {}),
          tone: input.tone,
          startDate: input.startDate,
          endDate: input.endDate,
          active: input.active,
        },
        ...(Object.keys($unset).length > 0 ? { $unset } : {}),
      },
      { returnDocument: "after", runValidators: true },
    )
      .lean<BannerDocument>()
      .exec();
    return updated ? toBannerDto(updated) : null;
  },

  async findById(id: string): Promise<BannerDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await BannerModel.findById(id).lean<BannerDocument>().exec();
    return doc ? toBannerDto(doc) : null;
  },

  async setActive(id: string, active: boolean): Promise<BannerDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const updated = await BannerModel.findByIdAndUpdate(
      id,
      { $set: { active } },
      { returnDocument: "after" },
    )
      .lean<BannerDocument>()
      .exec();
    return updated ? toBannerDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await BannerModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};

export const linkItemRepository = {
  async list(onlyActive = false): Promise<LinkItemDto[]> {
    const query = onlyActive ? { active: true } : {};
    const docs = await LinkItemModel.find(query)
      .sort({ order: 1, createdAt: 1 })
      .lean<LinkItemDocument[]>()
      .exec();
    return docs.map(toLinkItemDto);
  },

  async create(input: CreateLinkItemInput): Promise<LinkItemDto> {
    const created = await LinkItemModel.create(input);
    return toLinkItemDto(created.toObject());
  },

  async update(
    id: string,
    input: CreateLinkItemInput,
  ): Promise<LinkItemDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const $unset: Record<string, 1> = {};
    if (input.icon === undefined) $unset.icon = 1;
    if (input.imageUrl === undefined) $unset.imageUrl = 1;
    if (input.startDate === undefined) $unset.startDate = 1;
    if (input.endDate === undefined) $unset.endDate = 1;

    const updated = await LinkItemModel.findByIdAndUpdate(
      id,
      {
        $set: {
          label: input.label,
          url: input.url,
          ...(input.icon !== undefined ? { icon: input.icon } : {}),
          ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
          imageLayout: input.imageLayout,
          order: input.order,
          ...(input.startDate !== undefined
            ? { startDate: input.startDate }
            : {}),
          ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
          active: input.active,
        },
        ...(Object.keys($unset).length > 0 ? { $unset } : {}),
      },
      { returnDocument: "after", runValidators: true },
    )
      .lean<LinkItemDocument>()
      .exec();
    return updated ? toLinkItemDto(updated) : null;
  },

  async updateOrder(id: string, order: number): Promise<LinkItemDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const updated = await LinkItemModel.findByIdAndUpdate(
      id,
      { $set: { order } },
      { returnDocument: "after" },
    )
      .lean<LinkItemDocument>()
      .exec();
    return updated ? toLinkItemDto(updated) : null;
  },

  async reorder(orderedIds: readonly string[]): Promise<void> {
    const validIds = orderedIds.filter((id) => Types.ObjectId.isValid(id));
    if (validIds.length === 0) return;
    await LinkItemModel.bulkWrite(
      validIds.map((id, index) => ({
        updateOne: {
          filter: { _id: new Types.ObjectId(id) },
          update: { $set: { order: index } },
        },
      })),
    );
  },

  async findById(id: string): Promise<LinkItemDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await LinkItemModel.findById(id)
      .lean<LinkItemDocument>()
      .exec();
    return doc ? toLinkItemDto(doc) : null;
  },

  async setActive(id: string, active: boolean): Promise<LinkItemDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const updated = await LinkItemModel.findByIdAndUpdate(
      id,
      { $set: { active } },
      { returnDocument: "after" },
    )
      .lean<LinkItemDocument>()
      .exec();
    return updated ? toLinkItemDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await LinkItemModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
