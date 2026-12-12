import { Types } from "mongoose";
import { timeOfDayToMinutes } from "@/domain/time/civil-date";
import {
  ScheduleEntryModel,
  type ScheduleEntryDocument,
  type TimeSlotSubdocument,
} from "@/server/db/models/schedule-entry.model";
import type {
  CreateScheduleEntryInput,
  ScheduleEntryDto,
  TimeSlotDto,
} from "@/server/schemas/schedule.schema";

function toTimeSlotDto(slot: TimeSlotSubdocument): TimeSlotDto {
  return {
    id: slot._id.toString(),
    start: slot.start,
    ...(slot.end !== undefined ? { end: slot.end } : {}),
    ...(slot.label !== undefined ? { label: slot.label } : {}),
    broadcastPlanned: slot.broadcastPlanned,
  };
}

function toScheduleEntryDto(doc: ScheduleEntryDocument): ScheduleEntryDto {
  const slots = doc.slots
    .map(toTimeSlotDto)
    .sort((a, b) => timeOfDayToMinutes(a.start) - timeOfDayToMinutes(b.start));
  return {
    id: doc._id.toString(),
    type: doc.type,
    weekday: doc.weekday,
    communityId: doc.communityId.toString(),
    slots,
    tags: [...doc.tags],
    ...(doc.locationNote !== undefined
      ? { locationNote: doc.locationNote }
      : {}),
    ...(doc.note !== undefined ? { note: doc.note } : {}),
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const scheduleEntryRepository = {
  async list(onlyActive = false): Promise<ScheduleEntryDto[]> {
    const query = onlyActive ? { active: true } : {};
    const docs = await ScheduleEntryModel.find(query)
      .sort({ type: 1, weekday: 1 })
      .lean<ScheduleEntryDocument[]>()
      .exec();
    return docs.map(toScheduleEntryDto).sort((a, b) => {
      if (a.type !== b.type) return a.type.localeCompare(b.type);
      if (a.weekday !== b.weekday) return a.weekday - b.weekday;
      const aMin = a.slots[0] ? timeOfDayToMinutes(a.slots[0].start) : 0;
      const bMin = b.slots[0] ? timeOfDayToMinutes(b.slots[0].start) : 0;
      return aMin - bMin;
    });
  },

  async findById(id: string): Promise<ScheduleEntryDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await ScheduleEntryModel.findById(id)
      .lean<ScheduleEntryDocument>()
      .exec();
    return doc ? toScheduleEntryDto(doc) : null;
  },

  async create(input: CreateScheduleEntryInput): Promise<ScheduleEntryDto> {
    const created = await ScheduleEntryModel.create({
      type: input.type,
      weekday: input.weekday,
      communityId: new Types.ObjectId(input.communityId),
      slots: input.slots.map((slot) => ({
        ...(slot.id ? { _id: new Types.ObjectId(slot.id) } : {}),
        start: slot.start,
        ...(slot.end !== undefined ? { end: slot.end } : {}),
        ...(slot.label !== undefined ? { label: slot.label } : {}),
        broadcastPlanned: slot.broadcastPlanned,
      })),
      tags: input.tags,
      ...(input.locationNote !== undefined
        ? { locationNote: input.locationNote }
        : {}),
      ...(input.note !== undefined ? { note: input.note } : {}),
      active: input.active,
    });
    return toScheduleEntryDto(created.toObject());
  },

  async update(
    id: string,
    input: CreateScheduleEntryInput,
  ): Promise<ScheduleEntryDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const $unset: Record<string, 1> = {};
    if (input.locationNote === undefined) $unset.locationNote = 1;
    if (input.note === undefined) $unset.note = 1;

    const updated = await ScheduleEntryModel.findByIdAndUpdate(
      id,
      {
        $set: {
          type: input.type,
          weekday: input.weekday,
          communityId: new Types.ObjectId(input.communityId),
          slots: input.slots.map((slot) => ({
            ...(slot.id && Types.ObjectId.isValid(slot.id)
              ? { _id: new Types.ObjectId(slot.id) }
              : {}),
            start: slot.start,
            ...(slot.end !== undefined ? { end: slot.end } : {}),
            ...(slot.label !== undefined ? { label: slot.label } : {}),
            broadcastPlanned: slot.broadcastPlanned,
          })),
          tags: input.tags,
          ...(input.locationNote !== undefined
            ? { locationNote: input.locationNote }
            : {}),
          ...(input.note !== undefined ? { note: input.note } : {}),
          active: input.active,
        },
        ...(Object.keys($unset).length > 0 ? { $unset } : {}),
      },
      { returnDocument: "after", runValidators: true },
    )
      .lean<ScheduleEntryDocument>()
      .exec();
    return updated ? toScheduleEntryDto(updated) : null;
  },

  async setActive(
    id: string,
    active: boolean,
  ): Promise<ScheduleEntryDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const updated = await ScheduleEntryModel.findByIdAndUpdate(
      id,
      { $set: { active } },
      { returnDocument: "after" },
    )
      .lean<ScheduleEntryDocument>()
      .exec();
    return updated ? toScheduleEntryDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await ScheduleEntryModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },

  async count(): Promise<number> {
    return ScheduleEntryModel.countDocuments().exec();
  },
};
