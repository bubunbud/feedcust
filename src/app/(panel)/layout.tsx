import { Shell } from "@/components/shell";
import { ensureRolePermissions, permissionsFor } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  await ensureRolePermissions();
  const [permissions, accessRole] = await Promise.all([
    permissionsFor(user.role),
    prisma.accessRole.findUnique({ where: { code: user.role }, select: { name: true } }),
  ]);
  return (
    <Shell user={{ ...user, roleName: accessRole?.name }} permissions={permissions}>
      {children}
    </Shell>
  );
}
