import { Types } from "mongoose";
import {
  LivestreamOverrideModel,
  type LivestreamOverrideDocument,
} from "@/server/db/models/livestream-override.model";
import type { LivestreamOverrideDto } from "@/server/schemas/livestream-override.schema";

function toOverrideDto(doc: LivestreamOverrideDocument): LivestreamOverrideDto {
  return {
    id: doc._id.toString(),
    slotId: doc.slotId.toString(),
    date: doc.date,
    status: doc.status,
    ...(doc.note !== undefined ? { note: doc.note } : {}),
    createdBy: doc.createdBy.toString(),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const livestreamOverrideRepository = {
  async listByDateRange(
    startDate: string,
    endDate: string,
  ): Promise<LivestreamOverrideDto[]> {
    const docs = await LivestreamOverrideModel.find({
      date: { $gte: startDate, $lte: endDate },
    })
      .sort({ date: 1 })
      .lean<LivestreamOverrideDocument[]>()
      .exec();
    return docs.map(toOverrideDto);
  },

  async upsertCancelled(input: {
    readonly slotId: string;
    readonly date: string;
    readonly note?: string;
    readonly createdBy: string;
  }): Promise<LivestreamOverrideDto> {
    const doc = await LivestreamOverrideModel.findOneAndUpdate(
      {
        slotId: new Types.ObjectId(input.slotId),
        date: input.date,
      },
      {
        $set: {
          status: "cancelled",
          note: input.note,
          createdBy: new Types.ObjectId(input.createdBy),
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true },
    )
      .lean<LivestreamOverrideDocument>()
      .exec();

    if (!doc) {
      throw new Error("Não foi possível registrar o cancelamento.");
    }
    return toOverrideDto(doc);
  },

  async deleteBySlotAndDate(slotId: string, date: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(slotId)) {
      return false;
    }
    const res = await LivestreamOverrideModel.deleteOne({
      slotId: new Types.ObjectId(slotId),
      date,
    }).exec();
    return res.deletedCount === 1;
  },
};
