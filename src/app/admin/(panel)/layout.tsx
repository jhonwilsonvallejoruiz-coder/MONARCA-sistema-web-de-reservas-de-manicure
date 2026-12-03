import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/AdminShell";
import { getSession } from "@/lib/auth";
import { getPublicSettings } from "@/features/settings/settings";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getPublicSettings();

  return (
    <AdminShell
      user={{ name: session.name, email: session.email, role: session.role }}
      businessName={settings.businessName}
    >
      {children}
    </AdminShell>
  );
}
