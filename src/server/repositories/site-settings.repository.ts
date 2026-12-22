import {
  SiteSettingsModel,
  type SiteSettingsDocument,
} from "@/server/db/models/site-settings.model";
import type {
  SiteSettingsDto,
  SiteSettingsUpdateInput,
} from "@/server/schemas/site-settings.schema";

function toSiteSettingsDto(doc: SiteSettingsDocument): SiteSettingsDto {
  return {
    id: doc._id.toString(),
    officialName: doc.officialName,
    aliases: [...doc.aliases],
    address: doc.address,
    ...(doc.geo?.lat !== undefined && doc.geo?.lng !== undefined
      ? { geo: { lat: doc.geo.lat, lng: doc.geo.lng } }
      : {}),
    phone: doc.phone,
    cnpj: doc.cnpj ?? "",
    ...(doc.whatsappUrl !== undefined ? { whatsappUrl: doc.whatsappUrl } : {}),
    ...(doc.email !== undefined ? { email: doc.email } : {}),
    socials: {
      ...(doc.socials?.instagram !== undefined
        ? { instagram: doc.socials.instagram }
        : {}),
      ...(doc.socials?.facebook !== undefined
        ? { facebook: doc.socials.facebook }
        : {}),
      ...(doc.socials?.youtube !== undefined
        ? { youtube: doc.socials.youtube }
        : {}),
    },
    youtubeChannelId: doc.youtubeChannelId,
    livestream: {
      minutesBefore: doc.livestream?.minutesBefore ?? 15,
      minutesAfter: doc.livestream?.minutesAfter ?? 90,
    },
    imagePolicyVersion: doc.imagePolicyVersion,
    ...(doc.defaultOgImagePublicId !== undefined
      ? { defaultOgImagePublicId: doc.defaultOgImagePublicId }
      : {}),
    footerTheme: {
      mode: doc.footerTheme?.mode ?? "default",
      ...(doc.footerTheme?.fixedColor !== undefined
        ? { fixedColor: doc.footerTheme.fixedColor }
        : {}),
    },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const siteSettingsRepository = {
  async get(): Promise<SiteSettingsDto | null> {
    const doc = await SiteSettingsModel.findOne({ singletonKey: "default" })
      .lean<SiteSettingsDocument>()
      .exec();
    return doc ? toSiteSettingsDto(doc) : null;
  },

  async upsert(
    input: Omit<SiteSettingsUpdateInput, "footerTheme"> & {
      readonly footerTheme?: SiteSettingsUpdateInput["footerTheme"];
    },
  ): Promise<SiteSettingsDto> {
    const doc = await SiteSettingsModel.findOneAndUpdate(
      { singletonKey: "default" },
      {
        $set: {
          singletonKey: "default",
          officialName: input.officialName,
          aliases: input.aliases,
          address: input.address,
          geo: input.geo,
          phone: input.phone,
          cnpj: input.cnpj,
          whatsappUrl: input.whatsappUrl,
          email: input.email,
          socials: input.socials,
          youtubeChannelId: input.youtubeChannelId,
          livestream: input.livestream,
          imagePolicyVersion: input.imagePolicyVersion,
          defaultOgImagePublicId: input.defaultOgImagePublicId,
          footerTheme: input.footerTheme ?? { mode: "default" },
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
      },
    )
      .lean<SiteSettingsDocument>()
      .exec();

    if (!doc) {
      throw new Error("Falha ao gravar configurações do site.");
    }

    return toSiteSettingsDto(doc);
  },
};
