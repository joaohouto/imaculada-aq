import { Types } from "mongoose";
import {
  ScheduleExceptionModel,
  type ScheduleExceptionDocument,
} from "@/server/db/models/schedule-exception.model";
import type {
  CreateScheduleExceptionInput,
  ScheduleExceptionDto,
} from "@/server/schemas/schedule.schema";

function toScheduleExceptionDto(
  doc: ScheduleExceptionDocument,
): ScheduleExceptionDto {
  return {
    id: doc._id.toString(),
    title: doc.title,
    startDate: doc.startDate,
    endDate: doc.endDate,
    mode: doc.mode,
    scope: {
      types: [...doc.scope.types],
      ...(doc.scope.communityId !== undefined
        ? { communityId: doc.scope.communityId.toString() }
        : {}),
    },
    items: doc.items.map((item) => ({
      type: item.type,
      ...(item.communityId !== undefined
        ? { communityId: item.communityId.toString() }
        : {}),
      weekdays: [...item.weekdays],
      slots: item.slots.map((slot) => ({
        id: slot._id.toString(),
        start: slot.start,
        ...(slot.end !== undefined ? { end: slot.end } : {}),
        ...(slot.label !== undefined ? { label: slot.label } : {}),
        broadcastPlanned: slot.broadcastPlanned,
      })),
      tags: [...item.tags],
      ...(item.note !== undefined ? { note: item.note } : {}),
    })),
    ...(doc.note !== undefined ? { note: doc.note } : {}),
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const scheduleExceptionRepository = {
  async list(onlyActive = false): Promise<ScheduleExceptionDto[]> {
    const query = onlyActive ? { active: true } : {};
    const docs = await ScheduleExceptionModel.find(query)
      .sort({ startDate: 1, createdAt: 1 })
      .lean<ScheduleExceptionDocument[]>()
      .exec();
    return docs.map(toScheduleExceptionDto);
  },

  async findById(id: string): Promise<ScheduleExceptionDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await ScheduleExceptionModel.findById(id)
      .lean<ScheduleExceptionDocument>()
      .exec();
    return doc ? toScheduleExceptionDto(doc) : null;
  },

  async create(
    input: CreateScheduleExceptionInput,
  ): Promise<ScheduleExceptionDto> {
    const created = await ScheduleExceptionModel.create({
      title: input.title,
      startDate: input.startDate,
      endDate: input.endDate,
      mode: input.mode,
      scope: {
        types: input.scope.types,
        ...(input.scope.communityId !== undefined
          ? { communityId: new Types.ObjectId(input.scope.communityId) }
          : {}),
      },
      items: input.items.map((item) => ({
        type: item.type,
        ...(item.communityId !== undefined
          ? { communityId: new Types.ObjectId(item.communityId) }
          : {}),
        weekdays: item.weekdays,
        slots: item.slots.map((slot) => ({
          ...(slot.id ? { _id: new Types.ObjectId(slot.id) } : {}),
          start: slot.start,
          ...(slot.end !== undefined ? { end: slot.end } : {}),
          ...(slot.label !== undefined ? { label: slot.label } : {}),
          broadcastPlanned: slot.broadcastPlanned,
        })),
        tags: item.tags,
        ...(item.note !== undefined ? { note: item.note } : {}),
      })),
      ...(input.note !== undefined ? { note: input.note } : {}),
      active: input.active,
    });
    return toScheduleExceptionDto(created.toObject());
  },

  async setActive(
    id: string,
    active: boolean,
  ): Promise<ScheduleExceptionDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const updated = await ScheduleExceptionModel.findByIdAndUpdate(
      id,
      { $set: { active } },
      { returnDocument: "after" },
    )
      .lean<ScheduleExceptionDocument>()
      .exec();
    return updated ? toScheduleExceptionDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await ScheduleExceptionModel.deleteOne({ _id: id }).exec();
    return res.deletedCount === 1;
  },
};
