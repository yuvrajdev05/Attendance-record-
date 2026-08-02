import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAttendance } from "@/hooks/useAttendance";
import { subjectsApi, getErrorMessage } from "@/api";
import { PageHeader, GlassCard, EmptyState, Spinner } from "@/components";
import { CalendarCheck, Plus, Trash2, CheckCircle2, XCircle, X } from "lucide-react";
import type { Subject } from "@/types";
import { formatDate, DEFAULT_THRESHOLD } from "@/utils";

export default function AttendancePage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const { records, isLoading, error, refresh, addRecord, updateRecord, removeRecord } =
    useAttendance({ subjectId: selectedSubject || undefined });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    subject_id: "",
    attended: "true",
    date: new Date().toISOString().slice(0, 10),
    note: "",
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadSubjects = useCallback(async () => {
    try {
      const data = await subjectsApi.getSubjects();
      setSubjects(data);
      setForm((prev) => ({ ...prev, subject_id: data[0]?.id ?? "" }));
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  function openModal() {
    setForm({
      subject_id: subjects[0]?.id ?? "",
      attended: "true",
      date: new Date().toISOString().slice(0, 10),
      note: "",
    });
    setFormError(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await addRecord({
        subject_id: form.subject_id,
        attended: form.attended === "true",
        date: form.date || undefined,
        note: form.note || undefined,
      });
      setIsModalOpen(false);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle="Log and manage your lecture attendance"
        actions={
          <button className="btn-primary" onClick={openModal}>
            <Plus className="h-4 w-4" /> Log Attendance
          </button>
        }
      />

      {/* Filter */}
      <div className="mb-6">
        <label className="label">Filter by subject</label>
        <select
          className="input max-w-xs"
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
        >
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <Spinner />}
      {error && (
        <GlassCard>
          <p className="text-sm text-red-500">{error}</p>
          <button className="btn-ghost mt-3" onClick={refresh}>
            Retry
          </button>
        </GlassCard>
      )}

      {!isLoading && !error && records.length === 0 && (
        <EmptyState
          icon={<CalendarCheck className="h-12 w-12" />}
          title="No attendance records yet"
          message="Log your first class to start building your attendance history."
          action={
            <button className="btn-primary" onClick={openModal}>
              <Plus className="h-4 w-4" /> Log Attendance
            </button>
          }
        />
      )}

      {!isLoading && !error && records.length > 0 && (
        <GlassCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Subject</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Note</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const subject = subjectMap.get(r.subject_id);
                  return (
                    <tr
                      key={r.id}
                      className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                    >
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {formatDate(r.date)}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: subject?.color ?? "#6366f1" }}
                          />
                          {subject?.name ?? "Unknown"}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        {r.attended ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-500">
                            <CheckCircle2 className="h-3 w-3" /> Present
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-500">
                            <XCircle className="h-3 w-3" /> Absent
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">
                        {r.note || "—"}
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() =>
                            updateRecord(r.id, { attended: !r.attended })
                          }
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary dark:hover:bg-white/10"
                          title="Toggle status"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => removeRecord(r.id)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-red-500 dark:hover:bg-white/10"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Default attendance threshold: {DEFAULT_THRESHOLD}% — warnings appear
            when a subject drops below this.
          </p>
        </GlassCard>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <GlassCard
            animate={false}
            className="w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Log Attendance</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
                  {formError}
                </div>
              )}

              <div>
                <label className="label">Subject</label>
                <select
                  className="input"
                  required
                  value={form.subject_id}
                  onChange={(e) =>
                    setForm({ ...form, subject_id: e.target.value })
                  }
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Date</label>
                <input
                  type="date"
                  className="input"
                  required
                  value={form.date}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Status</label>
                <div className="flex gap-3">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="attended"
                      value="true"
                      checked={form.attended === "true"}
                      onChange={() => setForm({ ...form, attended: "true" })}
                      className="accent-emerald-500"
                    />
                    <span className="text-sm text-emerald-500">Present</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="attended"
                      value="false"
                      checked={form.attended === "false"}
                      onChange={() => setForm({ ...form, attended: "false" })}
                      className="accent-rose-500"
                    />
                    <span className="text-sm text-rose-500">Absent</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="label">Note (optional)</label>
                <input
                  className="input"
                  placeholder="e.g. Guest lecture"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

