import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { hasPermission, permissionsForRole, requiredPermissionForPath } from "@/lib/rbac";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();
  const pathname = (await headers()).get("x-pathname") || "/admin";
  const permission = requiredPermissionForPath(pathname);
  if (permission && !hasPermission(session.role, permission)) {
    redirect("/admin");
  }
  return (
    <AdminShell
      session={{
        name: session.name,
        email: session.email,
        permissions: permissionsForRole(session.role),
      }}
    >
      {children}
    </AdminShell>
  );
}
