import Link from "next/link";
import { PageHeader } from "@/components/ui";

export default function DeniedPage() {
  return (
    <>
      <PageHeader title="Not allowed" description="This account cannot open that page." />
      <Link href="/dasbor" className="text-sm font-medium text-[#2c3d72]">
        Back to the dashboard
      </Link>
    </>
  );
}
