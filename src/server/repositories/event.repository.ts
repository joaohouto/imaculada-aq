import { Types } from "mongoose";
import { ConflictError } from "@/lib/errors";
import {
  EventOccurrenceModel,
  type EventOccurrenceDocument,
} from "@/server/db/models/event-occurrence.model";
import {
  EventSeriesModel,
  type EventSeriesDocument,
} from "@/server/db/models/event-series.model";
import type {
  CreateEventOccurrenceInput,
  CreateEventSeriesInput,
  EventOccurrenceDto,
  EventSeriesDto,
} from "@/server/schemas/event.schema";

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

function toSeriesDto(doc: EventSeriesDocument): EventSeriesDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    category: doc.category,
    description: doc.description,
    ...(doc.pastoralId !== undefined
      ? { pastoralId: doc.pastoralId.toString() }
      : {}),
    ...(doc.typicalMonth !== undefined
      ? { typicalMonth: doc.typicalMonth }
      : {}),
    recurring: doc.recurring,
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function toOccurrenceDto(doc: EventOccurrenceDocument): EventOccurrenceDto {
  return {
    id: doc._id.toString(),
    seriesId: doc.seriesId.toString(),
    year: doc.year,
    ...(doc.startDate !== undefined ? { startDate: doc.startDate } : {}),
    ...(doc.endDate !== undefined ? { endDate: doc.endDate } : {}),
    ...(doc.startTime !== undefined ? { startTime: doc.startTime } : {}),
    ...(doc.endTime !== undefined ? { endTime: doc.endTime } : {}),
    ...(doc.location !== undefined ? { location: doc.location } : {}),
    status: doc.status,
    program: (doc.program ?? []).map((day) => ({
      dayLabel: day.dayLabel,
      items: [...(day.items ?? [])],
    })),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const eventRepository = {
  async listSeries(onlyActive = false): Promise<EventSeriesDto[]> {
    const query = onlyActive ? { active: true } : {};
    const docs = await EventSeriesModel.find(query)
      .sort({ name: 1 })
      .lean<EventSeriesDocument[]>()
      .exec();
    return docs.map(toSeriesDto);
  },

  async findSeriesById(id: string): Promise<EventSeriesDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await EventSeriesModel.findById(id)
      .lean<EventSeriesDocument>()
      .exec();
    return doc ? toSeriesDto(doc) : null;
  },

  async findSeriesBySlug(slug: string): Promise<EventSeriesDto | null> {
    const doc = await EventSeriesModel.findOne({
      slug: slug.trim().toLowerCase(),
    })
      .lean<EventSeriesDocument>()
      .exec();
    return doc ? toSeriesDto(doc) : null;
  },

  async createSeries(
    input: CreateEventSeriesInput & { readonly slug: string },
  ): Promise<EventSeriesDto> {
    try {
      const created = await EventSeriesModel.create({
        name: input.name,
        slug: input.slug,
        category: input.category,
        description: input.description,
        ...(input.pastoralId !== undefined
          ? { pastoralId: new Types.ObjectId(input.pastoralId) }
          : {}),
        ...(input.typicalMonth !== undefined
          ? { typicalMonth: input.typicalMonth }
          : {}),
        recurring: input.recurring,
        active: input.active,
      });
      return toSeriesDto(created.toObject());
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError("Já existe uma série de evento com este slug.");
      }
      throw error;
    }
  },

  async upsertSeriesBySlug(
    input: CreateEventSeriesInput & { readonly slug: string },
  ): Promise<EventSeriesDto> {
    const doc = await EventSeriesModel.findOneAndUpdate(
      { slug: input.slug },
      {
        $setOnInsert: {
          name: input.name,
          slug: input.slug,
          category: input.category,
          description: input.description,
          typicalMonth: input.typicalMonth,
          recurring: input.recurring,
          active: input.active,
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true },
    )
      .lean<EventSeriesDocument>()
      .exec();

    if (!doc) {
      throw new Error("Falha ao gravar série de evento.");
    }
    return toSeriesDto(doc);
  },

  async listOccurrences(): Promise<EventOccurrenceDto[]> {
    const docs = await EventOccurrenceModel.find()
      .sort({ year: -1, startDate: 1 })
      .lean<EventOccurrenceDocument[]>()
      .exec();
    return docs.map(toOccurrenceDto);
  },

  async findOccurrenceBySeriesAndYear(
    seriesId: string,
    year: number,
  ): Promise<EventOccurrenceDto | null> {
    if (!Types.ObjectId.isValid(seriesId)) return null;
    const doc = await EventOccurrenceModel.findOne({
      seriesId: new Types.ObjectId(seriesId),
      year,
    })
      .lean<EventOccurrenceDocument>()
      .exec();
    return doc ? toOccurrenceDto(doc) : null;
  },

  async createOccurrence(
    input: CreateEventOccurrenceInput,
  ): Promise<EventOccurrenceDto> {
    try {
      const created = await EventOccurrenceModel.create({
        seriesId: new Types.ObjectId(input.seriesId),
        year: input.year,
        ...(input.startDate !== undefined
          ? { startDate: input.startDate }
          : {}),
        ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
        ...(input.startTime !== undefined
          ? { startTime: input.startTime }
          : {}),
        ...(input.endTime !== undefined ? { endTime: input.endTime } : {}),
        ...(input.location !== undefined ? { location: input.location } : {}),
        status: input.status,
        program: input.program,
      });
      return toOccurrenceDto(created.toObject());
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError(
          `Já existe uma edição cadastrada para o ano ${input.year}.`,
        );
      }
      throw error;
    }
  },

  async setSeriesActive(
    id: string,
    active: boolean,
  ): Promise<EventSeriesDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const updated = await EventSeriesModel.findByIdAndUpdate(
      id,
      { $set: { active } },
      { returnDocument: "after" },
    )
      .lean<EventSeriesDocument>()
      .exec();
    return updated ? toSeriesDto(updated) : null;
  },

  async deleteSeriesById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    await EventOccurrenceModel.deleteMany({
      seriesId: new Types.ObjectId(id),
    }).exec();
    const res = await EventSeriesModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },

  async findOccurrenceById(id: string): Promise<EventOccurrenceDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await EventOccurrenceModel.findById(id)
      .lean<EventOccurrenceDocument>()
      .exec();
    return doc ? toOccurrenceDto(doc) : null;
  },

  async updateOccurrenceStatus(
    id: string,
    status: EventOccurrenceDto["status"],
  ): Promise<EventOccurrenceDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const updated = await EventOccurrenceModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { returnDocument: "after", runValidators: true },
    )
      .lean<EventOccurrenceDocument>()
      .exec();
    return updated ? toOccurrenceDto(updated) : null;
  },

  async deleteOccurrenceById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await EventOccurrenceModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
