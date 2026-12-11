import { permanentRedirect } from "next/navigation";

export default function LegacyAbincRedirectPage() {
  permanentRedirect("/abimc");
}
