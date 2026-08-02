import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { analyticsApi } from "@/api";
import {
  PageHeader,
  GlassCard,
  StatCard,
  Spinner,
  EmptyState,
  DoughnutChart,
  SubjectBarChart,
} from "@/components";
import {
  BookOpen,
  CalendarCheck,
  TrendingUp,
  AlertTriangle,
  GraduationCap,
} from "lucide-react";
import type { AnalyticsSummary } from "@/types";
import { DEFAULT_THRESHOLD, getStatusColor } from "@/utils";

export default function DashboardPage() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await analyticsApi.getAnalyticsSummary();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const firstName = user?.full_name.split(" ")[0] ?? "there";

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}! 👋`}
        subtitle="Here's your attendance overview"
      />

      {isLoading && <Spinner size="lg" />}

      {error && !isLoading && (
        <GlassCard>
          <p className="text-sm text-red-500">{error}</p>
          <button className="btn-ghost mt-3" onClick={load}>
            Retry
          </button>
        </GlassCard>
      )}

      {!isLoading && !error && summary && (
        <div className="space-y-6">
          {/* KPI cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Overall Attendance"
              value={`${summary.overall_percentage}%`}
              icon={<TrendingUp className="h-6 w-6" />}
              accent="from-emerald-500 to-teal-500"
              hint={`Target ≥ ${DEFAULT_THRESHOLD}%`}
              delay={0}
            />
            <StatCard
              label="Subjects"
              value={summary.total_subjects}
              icon={<BookOpen className="h-6 w-6" />}
              accent="from-indigo-500 to-blue-500"
              hint="Active subjects"
              delay={0.05}
            />
            <StatCard
              label="Classes Logged"
              value={summary.total_classes}
              icon={<CalendarCheck className="h-6 w-6" />}
              accent="from-violet-500 to-purple-500"
              hint={`${summary.attended_classes} attended · ${summary.missed_classes} missed`}
              delay={0.1}
            />
            <StatCard
              label="At Risk"
              value={summary.at_risk_subjects}
              icon={<AlertTriangle className="h-6 w-6" />}
              accent="from-rose-500 to-red-500"
              hint="Below threshold"
              delay={0.15}
            />
          </div>

          {summary.subject_stats.length === 0 ? (
            <EmptyState
              icon={<GraduationCap className="h-12 w-12" />}
              title="No subjects yet"
              message="Add your first subject to start logging attendance."
              action={
                <Link to="/subjects" className="btn-primary">
                  Add Subject
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Subject bars */}
              <GlassCard>
                <h3 className="card-title mb-4">Attendance by Subject</h3>
                <SubjectBarChart
                  dark={theme === "dark"}
                  data={summary.subject_stats.map((s) => ({
                    label: s.subject_name,
                    percentage: s.percentage,
                    color: getStatusColor(s.status),
                  }))}
                />
              </GlassCard>

              {/* Doughnut */}
              <GlassCard>
                <h3 className="card-title mb-4">Overall Split</h3>
                <DoughnutChart
                  dark={theme === "dark"}
                  attended={summary.attended_classes}
                  missed={summary.missed_classes}
                />
              </GlassCard>
            </div>
          )}

          {/* Subject list */}
          {summary.subject_stats.length > 0 && (
            <GlassCard>
              <h3 className="card-title mb-4">Subject Details</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      <th className="py-2 pr-4">Subject</th>
                      <th className="py-2 pr-4">Classes</th>
                      <th className="py-2 pr-4">Attended</th>
                      <th className="py-2 pr-4">Missed</th>
                      <th className="py-2 pr-4">%</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.subject_stats.map((s) => (
                      <tr
                        key={s.subject_id}
                        className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                      >
                        <td className="py-3 pr-4 font-medium">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: s.color }}
                            />
                            {s.subject_name}
                          </div>
                        </td>
                        <td className="py-3 pr-4">{s.total_classes}</td>
                        <td className="py-3 pr-4 text-emerald-500">{s.attended}</td>
                        <td className="py-3 pr-4 text-rose-500">{s.missed}</td>
                        <td className="py-3 pr-4 font-semibold">{s.percentage}%</td>
                        <td className="py-3">
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold capitalize"
                            style={{
                              color: getStatusColor(s.status),
                              backgroundColor: `${getStatusColor(s.status)}1a`,
                            }}
                          >
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
}

