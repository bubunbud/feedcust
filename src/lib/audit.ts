import { headers } from "next/headers";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function writeAudit(
  userId: string | null | undefined,
  action: string,
  entityType: string,
  entityId: string,
  changes?: Prisma.InputJsonValue,
) {
  const headerList = await headers();
  await prisma.auditLog.create({
    data: {
      userId: userId || null,
      action,
      entityType,
      entityId,
      changes,
      ipAddress: headerList.get("x-forwarded-for"),
      userAgent: headerList.get("user-agent"),
    },
  });
}
