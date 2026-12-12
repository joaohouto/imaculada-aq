import { Types } from "mongoose";
import type { AlbumProvider } from "@/domain/drive-url/validate-album-url";
import type { ContentStatus } from "@/domain/enums";
import { AlbumModel, type AlbumDocument } from "@/server/db/models/album.model";
import type { AlbumDto } from "@/server/schemas/album.schema";

function toAlbumDto(doc: AlbumDocument): AlbumDto {
  return {
    id: doc._id.toString(),
    title: doc.title,
    date: doc.date,
    ...(doc.eventOccurrenceId !== undefined
      ? { eventOccurrenceId: doc.eventOccurrenceId.toString() }
      : {}),
    ...(doc.pastoralId !== undefined
      ? { pastoralId: doc.pastoralId.toString() }
      : {}),
    ...(doc.communityId !== undefined
      ? { communityId: doc.communityId.toString() }
      : {}),
    driveUrl: doc.driveUrl,
    provider: doc.provider,
    ...(doc.coverPublicId !== undefined
      ? { coverPublicId: doc.coverPublicId }
      : {}),
    photographers: [...doc.photographers],
    tags: [...doc.tags],
    containsMinors: doc.containsMinors,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export interface AlbumPublicFilter {
  readonly year?: string;
  readonly query?: string;
  readonly communityId?: string;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface AlbumPage {
  readonly items: readonly AlbumDto[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
  readonly totalPages: number;
  readonly availableYears: readonly string[];
}

export const albumRepository = {
  async findById(id: string): Promise<AlbumDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await AlbumModel.findById(id).lean<AlbumDocument>().exec();
    return doc ? toAlbumDto(doc) : null;
  },

  async listForPanel(pastoralIds?: readonly string[]): Promise<AlbumDto[]> {
    const query = pastoralIds
      ? {
          pastoralId: {
            $in: pastoralIds
              .filter((id) => Types.ObjectId.isValid(id))
              .map((id) => new Types.ObjectId(id)),
          },
        }
      : {};
    const docs = await AlbumModel.find(query)
      .sort({ date: -1, createdAt: -1 })
      .lean<AlbumDocument[]>()
      .exec();
    return docs.map(toAlbumDto);
  },

  async listPublished(filter: AlbumPublicFilter = {}): Promise<AlbumPage> {
    const query: Record<string, unknown> = { status: "published" };

    if (filter.year && /^\d{4}$/.test(filter.year)) {
      query.date = {
        $gte: `${filter.year}-01-01`,
        $lte: `${filter.year}-12-31`,
      };
    }

    if (filter.communityId && Types.ObjectId.isValid(filter.communityId)) {
      query.communityId = new Types.ObjectId(filter.communityId);
    }

    if (filter.query && filter.query.trim().length > 0) {
      const escaped = filter.query
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      query.$or = [{ title: regex }, { tags: regex }];
    }

    const page = Math.max(1, filter.page ?? 1);
    const pageSize = Math.min(48, Math.max(1, filter.pageSize ?? 12));
    const skip = (page - 1) * pageSize;

    const [docs, total, allDates] = await Promise.all([
      AlbumModel.find(query)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean<AlbumDocument[]>()
        .exec(),
      AlbumModel.countDocuments(query).exec(),
      AlbumModel.find({ status: "published" }, { date: 1 })
        .lean<Array<{ date: string }>>()
        .exec(),
    ]);

    const availableYears = Array.from(
      new Set(
        allDates
          .map((d) => d.date.slice(0, 4))
          .filter((y) => /^\d{4}$/.test(y)),
      ),
    ).sort((a, b) => b.localeCompare(a));

    return {
      items: docs.map(toAlbumDto),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      availableYears,
    };
  },

  async create(input: {
    readonly title: string;
    readonly date: string;
    readonly eventOccurrenceId?: string;
    readonly pastoralId?: string;
    readonly communityId?: string;
    readonly driveUrl: string;
    readonly provider: AlbumProvider;
    readonly coverPublicId?: string;
    readonly photographers: readonly string[];
    readonly tags: readonly string[];
    readonly containsMinors: boolean;
    readonly status: ContentStatus;
  }): Promise<AlbumDto> {
    const created = await AlbumModel.create({
      title: input.title,
      date: input.date,
      ...(input.eventOccurrenceId
        ? { eventOccurrenceId: new Types.ObjectId(input.eventOccurrenceId) }
        : {}),
      ...(input.pastoralId
        ? { pastoralId: new Types.ObjectId(input.pastoralId) }
        : {}),
      ...(input.communityId
        ? { communityId: new Types.ObjectId(input.communityId) }
        : {}),
      driveUrl: input.driveUrl,
      provider: input.provider,
      ...(input.coverPublicId ? { coverPublicId: input.coverPublicId } : {}),
      photographers: [...input.photographers],
      tags: [...input.tags],
      containsMinors: input.containsMinors,
      status: input.status,
    });
    return toAlbumDto(created.toObject());
  },

  async update(
    id: string,
    input: {
      readonly title: string;
      readonly date: string;
      readonly eventOccurrenceId?: string;
      readonly pastoralId?: string;
      readonly communityId?: string;
      readonly driveUrl: string;
      readonly provider: AlbumProvider;
      readonly coverPublicId?: string;
      readonly photographers: readonly string[];
      readonly tags: readonly string[];
      readonly containsMinors: boolean;
      readonly status: ContentStatus;
    },
  ): Promise<AlbumDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const $unset: Record<string, 1> = {};
    if (!input.eventOccurrenceId) $unset.eventOccurrenceId = 1;
    if (!input.pastoralId) $unset.pastoralId = 1;
    if (!input.communityId) $unset.communityId = 1;
    if (!input.coverPublicId) $unset.coverPublicId = 1;

    const updated = await AlbumModel.findByIdAndUpdate(
      id,
      {
        $set: {
          title: input.title,
          date: input.date,
          ...(input.eventOccurrenceId
            ? { eventOccurrenceId: new Types.ObjectId(input.eventOccurrenceId) }
            : {}),
          ...(input.pastoralId
            ? { pastoralId: new Types.ObjectId(input.pastoralId) }
            : {}),
          ...(input.communityId
            ? { communityId: new Types.ObjectId(input.communityId) }
            : {}),
          driveUrl: input.driveUrl,
          provider: input.provider,
          ...(input.coverPublicId
            ? { coverPublicId: input.coverPublicId }
            : {}),
          photographers: [...input.photographers],
          tags: [...input.tags],
          containsMinors: input.containsMinors,
          status: input.status,
        },
        ...(Object.keys($unset).length > 0 ? { $unset } : {}),
      },
      { returnDocument: "after", runValidators: true },
    )
      .lean<AlbumDocument>()
      .exec();
    return updated ? toAlbumDto(updated) : null;
  },

  async setStatus(id: string, status: ContentStatus): Promise<AlbumDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const updated = await AlbumModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { returnDocument: "after" },
    )
      .lean<AlbumDocument>()
      .exec();
    return updated ? toAlbumDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await AlbumModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
