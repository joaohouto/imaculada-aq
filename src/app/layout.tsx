import type { Metadata } from "next";
import { Cinzel, Nunito } from "next/font/google";
import localFont from "next/font/local";
import { groupScheduleEntriesForDisplay } from "@/domain/schedule/group-schedule-rows";
import { getCanonicalSiteUrl } from "@/lib/seo";
import { getPublicScheduleBundle } from "@/server/services/schedule-service";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { SiteChrome } from "@/ui/site-chrome";
import { SiteFooter } from "@/ui/site-footer";
import { SiteHeader } from "@/ui/site-header";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-cinzel",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-nunito",
});

const theSignature = localFont({
  src: "../../public/Thesignature.ttf",
  display: "swap",
  preload: false,
  variable: "--font-kaushan",
});

export const metadata: Metadata = {
  metadataBase: new URL(getCanonicalSiteUrl()),
  title: {
    default: "Paróquia Nossa Senhora da Imaculada Conceição",
    template: "%s · Paróquia Imaculada Conceição",
  },
  description:
    "Site oficial da Paróquia Nossa Senhora da Imaculada Conceição — Aquidauana-MS, Diocese de Jardim.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Paróquia Nossa Senhora da Imaculada Conceição",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, scheduleBundle] = await Promise.all([
    getPublicSiteSettings(),
    getPublicScheduleBundle(),
  ]);

  const officeRows = groupScheduleEntriesForDisplay(
    scheduleBundle.entries.filter((e) => e.type === "office"),
  );
  const officeHoursSummary =
    officeRows.length > 0
      ? officeRows
          .map(
            (row) => `${row.weekdayLabel.toLowerCase()}, ${row.formattedTime}`,
          )
          .join("; ")
      : undefined;

  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${cinzel.variable} ${nunito.variable} ${theSignature.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <SiteChrome
          header={<SiteHeader />}
          footer={
            <SiteFooter
              officialName={settings.officialName}
              phone={settings.phone}
              officeHoursSummary={officeHoursSummary}
              instagramUrl={settings.socials.instagram}
              facebookUrl={settings.socials.facebook}
              youtubeUrl={settings.socials.youtube}
              whatsappUrl={settings.whatsappUrl}
            />
          }
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
