"use server";

import { revalidatePath } from "next/cache";
import { writeAudit } from "@/lib/audit";
import { can, ensureRolePermissions } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { isPermission, isRole, roleCode } from "@/lib/rbac";
import { currentUser } from "@/lib/session";

function selectedPermissions(formData: FormData) {
  return [...new Set(formData.getAll("permission").map(String).filter(isPermission))];
}

export async function saveRoleAccess(role: string, formData: FormData) {
  const actor = await currentUser();
  if (!actor || !(await can(actor.role, "users.write"))) return { error: "Only a super admin can manage roles." };
  await ensureRolePermissions();
  const existing = await prisma.accessRole.findUnique({ where: { code: role } });
  if (!existing) return { error: "That role was not found." };
  if (existing.locked) return { error: "This role always has every permission." };

  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 80) return { error: "A role name must be 2–80 characters." };
  const keys = selectedPermissions(formData);
  await prisma.$transaction([
    prisma.accessRole.update({ where: { code: role }, data: { name } }),
    prisma.rolePermission.deleteMany({ where: { role } }),
    ...(keys.length ? [prisma.rolePermission.createMany({ data: keys.map((permission) => ({ role, permission })) })] : []),
  ]);
  await writeAudit(actor.id, "Update role", "Role", role, { name, permissions: keys });
  revalidatePath("/pengaturan/peran");
  revalidatePath("/pengguna");
  return { ok: true };
}

export async function createRole(formData: FormData) {
  const actor = await currentUser();
  if (!actor || !(await can(actor.role, "users.write"))) return { error: "Only a super admin can manage roles." };
  await ensureRolePermissions();

  const name = String(formData.get("name") ?? "").trim();
  const code = roleCode(String(formData.get("code") ?? ""));
  if (name.length < 2 || name.length > 80) return { error: "A role name must be 2–80 characters." };
  if (!/^[a-z][a-z0-9_]{1,31}$/.test(code)) return { error: "A role code starts with a letter and uses lowercase letters, numbers, or underscores." };
  if (isRole(code)) return { error: "That code is reserved for a built-in role." };

  const taken = await prisma.accessRole.findUnique({ where: { code } });
  if (taken) return { error: "That role code is already in use." };

  const keys = selectedPermissions(formData);
  await prisma.$transaction([
    prisma.accessRole.create({ data: { code, name } }),
    ...(keys.length ? [prisma.rolePermission.createMany({ data: keys.map((permission) => ({ role: code, permission })) })] : []),
  ]);
  await writeAudit(actor.id, "Create role", "Role", code, { name, permissions: keys });
  revalidatePath("/pengaturan/peran");
  revalidatePath("/pengguna");
  return { ok: true };
}

export async function deleteRole(code: string) {
  const actor = await currentUser();
  if (!actor || !(await can(actor.role, "users.write"))) return { error: "Only a super admin can manage roles." };
  const existing = await prisma.accessRole.findUnique({ where: { code } });
  if (!existing) return { error: "That role was not found." };
  if (existing.locked || isRole(code)) return { error: "A built-in role cannot be deleted." };
  const used = await prisma.user.count({ where: { role: code, deletedAt: null } });
  if (used > 0) return { error: "This role is still assigned to a user. Move those users first." };

  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { role: code } }),
    prisma.accessRole.delete({ where: { code } }),
  ]);
  await writeAudit(actor.id, "Delete role", "Role", code, { name: existing.name });
  revalidatePath("/pengaturan/peran");
  return { ok: true };
}
