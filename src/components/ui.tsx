import Link from "next/link";
import { cn } from "@/lib/utils";

export function Button({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-lg px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-[#2c3d72] text-white hover:bg-[#24325f]",
        variant === "secondary" && "border border-[#d9e2ef] bg-white text-[#2c3d72] hover:bg-[#f7f9fd]",
        variant === "ghost" && "text-[#5c6b84] hover:bg-[#f7f9fd]",
        variant === "danger" && "border border-[#f3c7c7] bg-white text-[#8a2b2b] hover:bg-[#fff1f1]",
        className,
      )}
      {...props}
    />
  );
}

export function LinkButton({
  href,
  variant = "secondary",
  children,
}: {
  href: string;
  variant?: "primary" | "secondary" | "ghost";
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-lg px-3 text-sm font-medium",
        variant === "primary" && "bg-[#2c3d72] text-white hover:bg-[#24325f]",
        variant === "secondary" && "border border-[#d9e2ef] bg-white text-[#2c3d72] hover:bg-[#f7f9fd]",
        variant === "ghost" && "text-[#5c6b84] hover:bg-[#f7f9fd]",
      )}
    >
      {children}
    </Link>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-[#2c3d72]">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-[#8aa0b8]">{hint}</span> : null}
    </label>
  );
}

const control =
  "w-full rounded-lg border border-[#d9e2ef] bg-white px-3 py-2 text-sm text-[#2c3d72] outline-none placeholder:text-[#8aa0b8] focus:border-[#2c3d72] focus:ring-2 focus:ring-[#2c3d72]/15";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "min-h-28", className)} {...props} />;
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(control, className)} {...props} />;
}

export function Card({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("rounded-2xl border border-[#e6eef8] bg-white p-5 shadow-[0_8px_24px_rgba(44,61,114,0.06)]", className)}>
      {children}
    </section>
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "danger" }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
        tone === "neutral" && "bg-[#e4e7f0] text-[#2c3d72]",
        tone === "good" && "bg-[#e7f6ee] text-[#1d6b45]",
        tone === "warn" && "bg-[#fff5db] text-[#5c4a1a]",
        tone === "danger" && "bg-[#fff1f1] text-[#8a2b2b]",
      )}
    >
      {children}
    </span>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#2c3d72]">{title}</h1>
        {description ? <p className="mt-1 max-w-3xl text-sm text-[#5c6b84]">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function ErrorList({ errors }: { errors: string[] }) {
  if (!errors.length) return null;
  return (
    <div className="rounded-xl border border-[#f3c7c7] bg-[#fff1f1] px-3 py-2 text-sm text-[#8a2b2b]">
      {errors.map((error) => (
        <p key={error}>{error}</p>
      ))}
    </div>
  );
}

export function categoryTone(category: string | null): "neutral" | "good" | "warn" | "danger" {
  if (category === "EXCELLENT" || category === "VERY GOOD") return "good";
  if (category === "GOOD") return "neutral";
  if (category === "FAIR") return "warn";
  if (category === "POOR") return "danger";
  return "neutral";
}
