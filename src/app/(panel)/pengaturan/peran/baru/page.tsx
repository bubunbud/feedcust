import { RoleForm } from "@/components/role-form";
import { PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/session";

export default async function NewRolePage() {
  await requirePermission("users.write");
  return (
    <div>
      <PageHeader title="Add role" description="A new role can be chosen when adding or editing a user." />
      <RoleForm />
    </div>
  );
}
