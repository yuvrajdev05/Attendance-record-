import { useCallback, useEffect, useState } from "react";
import { reportsApi, subjectsApi, getErrorMessage } from "@/api";
import { PageHeader, GlassCard, EmptyState, Spinner } from "@/components";
import { FileText, Download, FileSpreadsheet } from "lucide-react";
import type { Subject } from "@/types";

export default function ReportsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<"pdf" | "csv" | null>(null);
  const [subjectId, setSubjectId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setSubjects(await subjectsApi.getSubjects());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleExport(format: "pdf" | "csv") {
    setExporting(format);
    setError(null);
    try {
      const blob = await reportsApi.exportReport(format, {
        subject_id: subjectId || undefined,
        from: from || undefined,
        to: to || undefined,
      });
      const ext = format === "pdf" ? "pdf" : "csv";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendai-report-${new Date().toISOString().slice(0, 10)}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setExporting(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Download your attendance data as PDF or CSV"
      />

      {isLoading && <Spinner />}
      {error && !isLoading && (
        <GlassCard>
          <p className="text-sm text-red-500">{error}</p>
          <button className="btn-ghost mt-3" onClick={load}>
            Retry
          </button>
        </GlassCard>
      )}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <GlassCard>
            <h3 className="card-title mb-4">Export Options</h3>
            <div className="space-y-4">
              <div>
                <label className="label">Subject (optional)</label>
                <select
                  className="input"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                >
                  <option value="">All subjects</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">From</label>
                  <input
                    type="date"
                    className="input"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">To</label>
                  <input
                    type="date"
                    className="input"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  className="btn-primary"
                  onClick={() => handleExport("pdf")}
                  disabled={exporting !== null}
                >
                  <Download className="h-4 w-4" />
                  {exporting === "pdf" ? "Generating PDF..." : "Export PDF"}
                </button>
                <button
                  className="btn-ghost border border-slate-300 dark:border-slate-700"
                  onClick={() => handleExport("csv")}
                  disabled={exporting !== null}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  {exporting === "csv" ? "Generating CSV..." : "Export CSV"}
                </button>
              </div>
            </div>
          </GlassCard>

          <div className="space-y-4">
            <GlassCard>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold">PDF Report</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    A formatted document with subject-wise attendance breakdown.
                  </p>
                </div>
              </div>
            </GlassCard>
            <GlassCard>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold">CSV Export</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Raw data file compatible with Excel, Google Sheets, and more.
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {!isLoading && !error && subjects.length === 0 && (
        <EmptyState
          icon={<FileText className="h-12 w-12" />}
          title="No data to report yet"
          message="Add subjects and log attendance to generate reports."
        />
      )}
    </div>
  );
}

