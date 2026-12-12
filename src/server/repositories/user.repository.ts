import { Types } from "mongoose";
import { ConflictError } from "@/lib/errors";
import { UserModel, type UserDocument } from "@/server/db/models/user.model";
import type {
  CreateUserInput,
  UpdateUserInput,
  UserDto,
} from "@/server/schemas/user.schema";

function toUserDto(doc: UserDocument): UserDto {
  return {
    id: doc._id.toString(),
    email: doc.email,
    name: doc.name,
    role: doc.role,
    pastoralIds: doc.pastoralIds.map((item) => item.toString()),
    status: doc.status,
    ...(doc.googleSub !== undefined ? { googleSub: doc.googleSub } : {}),
    ...(doc.avatarUrl !== undefined ? { avatarUrl: doc.avatarUrl } : {}),
    ...(doc.lastLoginAt !== undefined ? { lastLoginAt: doc.lastLoginAt } : {}),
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

export const userRepository = {
  async findById(id: string): Promise<UserDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await UserModel.findById(id).lean<UserDocument>().exec();
    return doc ? toUserDto(doc) : null;
  },

  async findByEmail(email: string): Promise<UserDto | null> {
    const normalized = email.trim().toLowerCase();
    const doc = await UserModel.findOne({ email: normalized })
      .lean<UserDocument>()
      .exec();
    return doc ? toUserDto(doc) : null;
  },

  async findByGoogleSub(googleSub: string): Promise<UserDto | null> {
    const doc = await UserModel.findOne({ googleSub })
      .lean<UserDocument>()
      .exec();
    return doc ? toUserDto(doc) : null;
  },

  async list(): Promise<UserDto[]> {
    const docs = await UserModel.find()
      .sort({ createdAt: -1 })
      .lean<UserDocument[]>()
      .exec();
    return docs.map(toUserDto);
  },

  async countAdmins(): Promise<number> {
    return UserModel.countDocuments({ role: "admin" }).exec();
  },

  async countActiveAdmins(): Promise<number> {
    return UserModel.countDocuments({
      role: "admin",
      status: "active",
    }).exec();
  },

  async create(input: CreateUserInput): Promise<UserDto> {
    try {
      const created = await UserModel.create({
        email: input.email.trim().toLowerCase(),
        name: input.name,
        role: input.role,
        pastoralIds: input.pastoralIds.map((id) => new Types.ObjectId(id)),
        status: input.status,
        ...(input.googleSub !== undefined
          ? { googleSub: input.googleSub }
          : {}),
      });
      return toUserDto(created.toObject());
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError("Já existe um usuário com este e-mail.");
      }
      throw error;
    }
  },

  async update(id: string, input: UpdateUserInput): Promise<UserDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const updatePayload: Record<string, unknown> = {};
    if (input.name !== undefined) updatePayload.name = input.name;
    if (input.role !== undefined) updatePayload.role = input.role;
    if (input.status !== undefined) updatePayload.status = input.status;
    if (input.pastoralIds !== undefined) {
      updatePayload.pastoralIds = input.pastoralIds.map(
        (pid) => new Types.ObjectId(pid),
      );
    }

    const updated = await UserModel.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { returnDocument: "after", runValidators: true },
    )
      .lean<UserDocument>()
      .exec();

    return updated ? toUserDto(updated) : null;
  },

  async activateWithGoogleSub(
    id: string,
    googleSub: string,
    loginAt: Date,
    avatarUrl?: string,
  ): Promise<UserDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    try {
      const updated = await UserModel.findByIdAndUpdate(
        id,
        {
          $set: {
            googleSub,
            status: "active",
            lastLoginAt: loginAt,
            ...(avatarUrl ? { avatarUrl } : {}),
          },
        },
        { returnDocument: "after", runValidators: true },
      )
        .lean<UserDocument>()
        .exec();

      return updated ? toUserDto(updated) : null;
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError(
          "Esta conta Google já está vinculada a outro usuário.",
        );
      }
      throw error;
    }
  },

  async recordLogin(
    id: string,
    loginAt: Date,
    avatarUrl?: string,
  ): Promise<UserDto | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const updated = await UserModel.findByIdAndUpdate(
      id,
      {
        $set: {
          lastLoginAt: loginAt,
          ...(avatarUrl ? { avatarUrl } : {}),
        },
      },
      { returnDocument: "after" },
    )
      .lean<UserDocument>()
      .exec();

    return updated ? toUserDto(updated) : null;
  },

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const result = await UserModel.deleteOne({ _id: id }).exec();
    return result.deletedCount === 1;
  },
};
