import type { Metadata } from "next";
import { Alex_Brush, Cinzel, Nunito } from "next/font/google";
import { resolveFooterTone } from "@/domain/liturgy/footer-theme";
import { getLiturgicalDay } from "@/domain/liturgy/resolve";
import { groupScheduleEntriesForDisplay } from "@/domain/schedule/group-schedule-rows";
import { toParishCivilDate } from "@/domain/time/civil-date";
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

const alexBrush = Alex_Brush({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-alex-brush",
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
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Paróquia Nossa Senhora da Imaculada Conceição — Aquidauana-MS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og.jpg"],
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

  const liturgicalToday = getLiturgicalDay(toParishCivilDate(new Date()));
  const footerTone = resolveFooterTone(
    settings.footerTheme,
    liturgicalToday?.color,
  );

  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      data-liturgical-theme={footerTone !== "default" ? footerTone : undefined}
      className={`${cinzel.variable} ${nunito.variable} ${alexBrush.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <SiteChrome
          header={<SiteHeader />}
          footer={
            <SiteFooter
              officialName={settings.officialName}
              officeHoursSummary={officeHoursSummary}
              instagramUrl={settings.socials.instagram}
              facebookUrl={settings.socials.facebook}
              youtubeUrl={settings.socials.youtube}
              whatsappUrl={settings.whatsappUrl}
              tone={footerTone}
            />
          }
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
