import { UserForm } from "@/components/user-form";
import { PageHeader } from "@/components/ui";
import { ensureRolePermissions } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export default async function NewUserPage() {
  await requirePermission("users.write");
  await ensureRolePermissions();
  const roles = await prisma.accessRole.findMany({ orderBy: { name: "asc" } });
  return (
    <div>
      <PageHeader title="Add user" description="The new user can sign in with this email and password." />
      <UserForm roles={roles.map((role) => ({ code: role.code, name: role.name }))} />
    </div>
  );
}
