import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/auth/session";
import { PanelShell } from "@/ui/panel-shell";

export const dynamic = "force-dynamic";

export default async function ProtectedPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/painel/entrar");
  }

  return <PanelShell user={user}>{children}</PanelShell>;
}
