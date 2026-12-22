import { Types } from "mongoose";
import type { ContentStatus, PostCategory } from "@/domain/enums";
import type { SacramentSlug } from "@/domain/sacraments/schema";
import { ConflictError } from "@/lib/errors";
import { PostModel, type PostDocument } from "@/server/db/models/post.model";
import type { PostDto } from "@/server/schemas/post.schema";

function toPostDto(doc: PostDocument): PostDto {
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    summary: doc.summary,
    bodyHtml: doc.bodyHtml,
    ...(doc.coverPublicId !== undefined
      ? { coverPublicId: doc.coverPublicId }
      : {}),
    ...(doc.coverAlt !== undefined ? { coverAlt: doc.coverAlt } : {}),
    category: doc.category,
    ...(doc.sacramentSlug !== undefined
      ? { sacramentSlug: doc.sacramentSlug as SacramentSlug }
      : {}),
    ...(doc.expiresAt !== undefined ? { expiresAt: doc.expiresAt } : {}),
    ...(doc.pastoralId !== undefined
      ? { pastoralId: doc.pastoralId.toString() }
      : {}),
    authorId: doc.authorId.toString(),
    status: doc.status,
    ...(doc.publishedAt !== undefined ? { publishedAt: doc.publishedAt } : {}),
    pinned: doc.pinned,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

export const postRepository = {
  async listAllSlugs(): Promise<string[]> {
    const docs = await PostModel.find({}, { slug: 1 })
      .lean<Array<{ slug: string }>>()
      .exec();
    return docs.map((d) => d.slug);
  },

  async findById(id: string): Promise<PostDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await PostModel.findById(id).lean<PostDocument>().exec();
    return doc ? toPostDto(doc) : null;
  },

  async findPublishedBySlug(slug: string): Promise<PostDto | null> {
    const doc = await PostModel.findOne({
      slug: slug.trim().toLowerCase(),
      status: "published",
    })
      .lean<PostDocument>()
      .exec();
    return doc ? toPostDto(doc) : null;
  },

  async listPublished(filter?: {
    readonly category?: PostCategory;
    readonly pinnedOnly?: boolean;
    readonly sacramentSlug?: SacramentSlug;
    readonly anySacrament?: boolean;
    readonly activeOnDate?: string;
    readonly limit?: number;
  }): Promise<PostDto[]> {
    const query: Record<string, unknown> = { status: "published" };
    if (filter?.category) {
      query.category = filter.category;
    }
    if (filter?.pinnedOnly) {
      query.pinned = true;
    }
    if (filter?.sacramentSlug) {
      query.sacramentSlug = filter.sacramentSlug;
    } else if (filter?.anySacrament) {
      query.sacramentSlug = { $exists: true, $ne: null };
    }
    if (filter?.activeOnDate) {
      query.$or = [
        { expiresAt: { $exists: false } },
        { expiresAt: null },
        { expiresAt: "" },
        { expiresAt: { $gte: filter.activeOnDate } },
      ];
    }

    let cursor = PostModel.find(query).sort({
      pinned: -1,
      publishedAt: -1,
      createdAt: -1,
    });
    if (filter?.limit) {
      cursor = cursor.limit(filter.limit);
    }

    const docs = await cursor.lean<PostDocument[]>().exec();
    return docs.map(toPostDto).sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      const timeA = (a.publishedAt ?? a.createdAt).getTime();
      const timeB = (b.publishedAt ?? b.createdAt).getTime();
      return timeB - timeA;
    });
  },

  async listForPanel(pastoralIds?: readonly string[]): Promise<PostDto[]> {
    const query = pastoralIds
      ? {
          pastoralId: {
            $in: pastoralIds
              .filter((id) => Types.ObjectId.isValid(id))
              .map((id) => new Types.ObjectId(id)),
          },
        }
      : {};

    const docs = await PostModel.find(query)
      .sort({ updatedAt: -1 })
      .lean<PostDocument[]>()
      .exec();
    return docs.map(toPostDto);
  },

  async create(input: {
    readonly title: string;
    readonly slug: string;
    readonly summary: string;
    readonly bodyHtml: string;
    readonly coverPublicId?: string;
    readonly coverAlt?: string;
    readonly category: PostCategory;
    readonly sacramentSlug?: SacramentSlug;
    readonly expiresAt?: string;
    readonly pastoralId?: string;
    readonly authorId: string;
    readonly status: ContentStatus;
    readonly publishedAt?: Date;
    readonly pinned: boolean;
  }): Promise<PostDto> {
    try {
      const created = await PostModel.create({
        title: input.title,
        slug: input.slug,
        summary: input.summary,
        bodyHtml: input.bodyHtml,
        ...(input.coverPublicId !== undefined
          ? { coverPublicId: input.coverPublicId }
          : {}),
        ...(input.coverAlt !== undefined ? { coverAlt: input.coverAlt } : {}),
        category: input.category,
        ...(input.sacramentSlug !== undefined
          ? { sacramentSlug: input.sacramentSlug }
          : {}),
        ...(input.expiresAt !== undefined
          ? { expiresAt: input.expiresAt }
          : {}),
        ...(input.pastoralId !== undefined
          ? { pastoralId: new Types.ObjectId(input.pastoralId) }
          : {}),
        authorId: new Types.ObjectId(input.authorId),
        status: input.status,
        ...(input.publishedAt !== undefined
          ? { publishedAt: input.publishedAt }
          : {}),
        pinned: input.pinned,
      });
      return toPostDto(created.toObject());
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError("Já existe uma notícia com este slug.");
      }
      throw error;
    }
  },

  async update(
    id: string,
    payload: Partial<{
      readonly title: string;
      readonly slug: string;
      readonly summary: string;
      readonly bodyHtml: string;
      readonly coverPublicId?: string | null;
      readonly coverAlt?: string | null;
      readonly category: PostCategory;
      readonly sacramentSlug?: SacramentSlug | null;
      readonly expiresAt?: string | null;
      readonly status: ContentStatus;
      readonly publishedAt?: Date;
      readonly pinned: boolean;
    }>,
  ): Promise<PostDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;

    const $set: Record<string, unknown> = {};
    const $unset: Record<string, 1> = {};

    for (const [key, value] of Object.entries(payload)) {
      if (value === undefined) continue;
      if (value === null) {
        $unset[key] = 1;
      } else {
        $set[key] = value;
      }
    }

    const updateDoc: Record<string, unknown> = {};
    if (Object.keys($set).length > 0) updateDoc.$set = $set;
    if (Object.keys($unset).length > 0) updateDoc.$unset = $unset;

    const updated = await PostModel.findByIdAndUpdate(id, updateDoc, {
      returnDocument: "after",
      runValidators: true,
    })
      .lean<PostDocument>()
      .exec();
    return updated ? toPostDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await PostModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
