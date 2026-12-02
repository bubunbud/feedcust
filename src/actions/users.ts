"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { writeAudit } from "@/lib/audit";
import { can, ensureRolePermissions } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";

const userSchema = z.object({
  name: z.string().trim().min(2, "The name must be at least 2 characters.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  role: z.string().trim().min(1, "Choose a role."),
  password: z.string().min(8, "The password must be at least 8 characters.").or(z.literal("")),
  isActive: z.boolean(),
});

export async function saveUser(id: string | null, formData: FormData) {
  const actor = await currentUser();
  if (!actor || !(await can(actor.role, "users.write"))) return { error: "Only a super admin can manage users." };
  const parsed = userSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? "").toLowerCase(),
    role: String(formData.get("role") ?? ""),
    password: String(formData.get("password") ?? ""),
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "The user details are not valid." };
  if (!id && !parsed.data.password) return { error: "A password is required for a new user." };
  await ensureRolePermissions();
  const roleRow = await prisma.accessRole.findUnique({ where: { code: parsed.data.role } });
  if (!roleRow) return { error: "That role is not recognized." };

  const emailOwner = await prisma.user.findFirst({
    where: { email: parsed.data.email, NOT: id ? { id } : undefined },
  });
  if (emailOwner) return { error: "That email is already in use." };
  if (id === actor.id && !parsed.data.isActive) return { error: "You cannot deactivate your own account." };
  if (id) {
    const existing = await prisma.user.findFirst({ where: { id, deletedAt: null } });
    if (!existing) return { error: "That user was not found." };
    if (existing.role === "super_admin" && parsed.data.role !== "super_admin") {
      const others = await prisma.user.count({ where: { role: "super_admin", deletedAt: null, isActive: true, NOT: { id } } });
      if (others === 0) return { error: "The last active super admin cannot change role." };
    }
  }

  const passwordHash = parsed.data.password ? await bcrypt.hash(parsed.data.password, 10) : undefined;
  const saved = id
    ? await prisma.user.update({
        where: { id },
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          role: parsed.data.role,
          isActive: parsed.data.isActive,
          ...(passwordHash ? { passwordHash } : {}),
        },
      })
    : await prisma.user.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          role: parsed.data.role,
          isActive: parsed.data.isActive,
          passwordHash: passwordHash!,
        },
      });

  await writeAudit(actor.id, id ? "Update user" : "Create user", "User", saved.id, {
    email: saved.email,
    role: saved.role,
    active: saved.isActive,
  });
  revalidatePath("/pengguna");
  return { ok: true };
}

export async function deleteUser(id: string) {
  const actor = await currentUser();
  if (!actor || !(await can(actor.role, "users.write"))) return { error: "Only a super admin can manage users." };
  if (id === actor.id) return { error: "You cannot delete your own account." };

  const existing = await prisma.user.findFirst({ where: { id, deletedAt: null } });
  if (!existing) return { error: "That user was not found." };
  if (existing.role === "super_admin") {
    const others = await prisma.user.count({ where: { role: "super_admin", deletedAt: null, NOT: { id } } });
    if (others === 0) return { error: "The last super admin cannot be deleted." };
  }

  await prisma.user.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      isActive: false,
      email: `archived.${id}@removed.local`,
    },
  });
  await writeAudit(actor.id, "Delete user", "User", id, { email: existing.email, role: existing.role });
  revalidatePath("/pengguna");
  return { ok: true };
}
