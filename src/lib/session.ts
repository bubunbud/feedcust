import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/access";
import type { Permission } from "@/lib/rbac";

export async function currentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findFirst({
    where: { id: session.user.id, deletedAt: null, isActive: true },
    select: { id: true, name: true, email: true, role: true },
  });
  return user;
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/masuk");
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!(await can(user.role, permission))) redirect("/tidak-diizinkan");
  return user;
}
