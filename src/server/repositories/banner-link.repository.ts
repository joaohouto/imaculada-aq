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
};
