"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function CategoryChart({ data }: { data: { name: string; jumlah: number }[] }) {
  if (!data.length) return <p className="text-sm text-[#8aa0b8]">No responses to score yet.</p>;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke="#e6eef8" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: "#5c6b84", fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: "#5c6b84", fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="jumlah" fill="#2c3d72" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
