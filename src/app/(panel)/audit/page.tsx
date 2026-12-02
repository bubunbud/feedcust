import { PageHeader } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

const dateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default async function AuditPage() {
  await requirePermission("audit.read");
  const logs = await prisma.auditLog.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <div>
      <PageHeader title="Audit log" description="Changes to products, questions, questionnaires, responses, users, and roles." />
      <div className="overflow-hidden rounded-2xl border border-[#e6eef8] bg-white shadow-[0_8px_24px_rgba(44,61,114,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-[#f7f9fd] text-[#8aa0b8]">
              <tr>
                <th className="px-3 py-2 font-medium">Time</th>
                <th className="px-3 py-2 font-medium">User</th>
                <th className="px-3 py-2 font-medium">Action</th>
                <th className="px-3 py-2 font-medium">Record</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-[#8aa0b8]">
                    No audit entries yet.
                  </td>
                </tr>
              ) : null}
              {logs.map((log) => (
                <tr key={log.id} className="border-t border-[#eef3f8]">
                  <td className="px-3 py-2">{dateTime.format(log.createdAt)}</td>
                  <td className="px-3 py-2">{log.user?.name ?? "System"}</td>
                  <td className="px-3 py-2">{log.action}</td>
                  <td className="px-3 py-2">
                    {log.entityType}
                    <span className="block text-xs text-[#8aa0b8]">{log.entityId}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
