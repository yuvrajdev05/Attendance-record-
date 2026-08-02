import { useCallback, useEffect, useState, type FormEvent } from "react";
import { subjectsApi } from "@/api";
import { PageHeader, GlassCard, EmptyState, Spinner } from "@/components";
import { getErrorMessage } from "@/api";
import { BookOpen, Plus, Pencil, Trash2, X } from "lucide-react";
import type { Subject } from "@/types";

const COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
];

interface FormState {
  name: string;
  code: string;
  instructor: string;
  color: string;
}

const emptyForm: FormState = { name: "", code: "", instructor: "", color: COLORS[0] };

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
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

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEdit(s: Subject) {
    setEditing(s);
    setForm({
      name: s.name,
      code: s.code,
      instructor: s.instructor ?? "",
      color: s.color,
    });
    setFormError(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        await subjectsApi.updateSubject(editing.id, {
          ...form,
          instructor: form.instructor || null,
        });
      } else {
        await subjectsApi.createSubject({
          name: form.name,
          code: form.code,
          instructor: form.instructor || null,
          color: form.color,
        });
      }
      setIsModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this subject and its attendance records?")) return;
    try {
      await subjectsApi.deleteSubject(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Subjects"
        subtitle="Manage the subjects you're tracking"
        actions={
          <button className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add Subject
          </button>
        }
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

      {!isLoading && !error && subjects.length === 0 && (
        <EmptyState
          icon={<BookOpen className="h-12 w-12" />}
          title="No subjects yet"
          message="Add your first subject to start logging attendance and tracking your progress."
          action={
            <button className="btn-primary" onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Subject
            </button>
          }
        />
      )}

      {!isLoading && !error && subjects.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s, i) => (
            <GlassCard key={s.id} delay={i * 0.04} className="group relative">
              <div
                className="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl"
                style={{ backgroundColor: s.color }}
              />
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-md"
                  style={{ backgroundColor: s.color }}
                >
                  <BookOpen className="h-5 w-5" />
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(s)}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary dark:hover:bg-white/10"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-red-500 dark:hover:bg-white/10"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="mt-4 text-lg font-semibold">{s.name}</h3>
              <p className="text-sm font-mono text-slate-500 dark:text-slate-400">
                {s.code}
              </p>
              {s.instructor && (
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                  {s.instructor}
                </p>
              )}
            </GlassCard>
          ))}
        </div>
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
              <h3 className="text-lg font-semibold">
                {editing ? "Edit Subject" : "Add Subject"}
              </h3>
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
                <label className="label">Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Data Structures"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Code</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. CS201"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Instructor (optional)</label>
                <input
                  className="input"
                  placeholder="e.g. Dr. Smith"
                  value={form.instructor}
                  onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Color</label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, color: c })}
                      className={`h-8 w-8 rounded-full transition ${
                        form.color === c
                          ? "ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900"
                          : ""
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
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
                  {saving ? "Saving..." : editing ? "Save Changes" : "Add Subject"}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

