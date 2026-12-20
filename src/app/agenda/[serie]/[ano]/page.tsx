import { permanentRedirect } from "next/navigation";

export default async function LegacyAgendaEditionRedirectPage({
  params,
}: {
  readonly params: Promise<{ serie: string; ano: string }>;
}) {
  const { serie, ano } = await params;
  permanentRedirect(
    `/calendario/${encodeURIComponent(serie)}/${encodeURIComponent(ano)}`,
  );
}
