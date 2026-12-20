import { permanentRedirect } from "next/navigation";

export default function LegacyAgendaRedirectPage() {
  permanentRedirect("/calendario");
}
