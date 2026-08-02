import type { ReactNode } from "react";
import GlassCard from "./GlassCard";

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  accent?: string;
  hint?: string;
  delay?: number;
}

export default function StatCard({
  label,
  value,
  icon,
  accent = "from-primary to-accent",
  hint,
  delay = 0,
}: StatCardProps) {
  return (
    <GlassCard delay={delay} className="flex items-center gap-4">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white shadow-lg`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="text-2xl font-bold leading-tight">{value}</p>
        {hint && (
          <p className="text-[11px] text-slate-400 dark:text-slate-500">{hint}</p>
        )}
      </div>
    </GlassCard>
  );
}

