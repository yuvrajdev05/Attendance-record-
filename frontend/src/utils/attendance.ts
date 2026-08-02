import type { SubjectStat } from "@/types";

export const DEFAULT_THRESHOLD = 75;

export type RiskStatus = "safe" | "warning" | "critical";

export function computePercentage(attended: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((attended / total) * 1000) / 10;
}

export function getRiskStatus(
  percentage: number,
  threshold: number = DEFAULT_THRESHOLD
): RiskStatus {
  if (percentage < threshold - 10) return "critical";
  if (percentage < threshold) return "warning";
  return "safe";
}

export function getStatusColor(status: RiskStatus): string {
  switch (status) {
    case "safe":
      return "#22c55e";
    case "warning":
      return "#f59e0b";
    case "critical":
      return "#ef4444";
    default:
      return "#6366f1";
  }
}

export function summarizeStats(stats: SubjectStat[]) {
  const totalClasses = stats.reduce((sum, s) => sum + s.total_classes, 0);
  const attended = stats.reduce((sum, s) => sum + s.attended, 0);
  const missed = stats.reduce((sum, s) => sum + s.missed, 0);
  const atRisk = stats.filter((s) => s.status !== "safe").length;

  return {
    totalClasses,
    attended,
    missed,
    overallPercentage: computePercentage(attended, totalClasses),
    atRisk,
  };
}

/**
 * How many consecutive classes must be attended to reach the target percentage.
 */
export function classesNeededToReachTarget(
  attended: number,
  total: number,
  target: number
): number {
  if (target <= 0) return 0;
  if (total === 0) return 0;
  if (computePercentage(attended, total) >= target) return 0;

  // Need n classes such that (attended + n) / (total + n) >= target/100
  const t = target / 100;
  const needed = Math.ceil((t * total - attended) / (1 - t));
  return Math.max(0, needed);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

