import { useCallback, useEffect, useState, type FormEvent } from "react";
import { settingsApi, authApi, getErrorMessage } from "@/api";
import { PageHeader, GlassCard, Spinner } from "@/components";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Save, User } from "lucide-react";

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isLoading, setIsLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [threshold, setThreshold] = useState(75);
  const [darkMode, setDarkMode] = useState(theme === "dark");
  const [notifyRisk, setNotifyRisk] = useState(true);
  const [notifyReminders, setNotifyReminders] = useState(true);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await settingsApi.getSettings();
      setThreshold(data.threshold_pct);
      setDarkMode(data.dark_mode);
      setNotifyRisk(!!data.notification_prefs?.risk);
      setNotifyReminders(!!data.notification_prefs?.reminders);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setFullName(user?.full_name ?? "");
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      await settingsApi.updateSettings({
        threshold_pct: threshold,
        dark_mode: darkMode,
        notification_prefs: {
          risk: notifyRisk,
          reminders: notifyReminders,
        },
      });
      setMessage("Settings saved successfully");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateName(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const updatedUser = await authApi.updateMe({ full_name: fullName });
      setUser(updatedUser);
      setMessage("Profile updated successfully");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your preferences" />

      {error && (
        <GlassCard className="mb-6">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      )}
      {message && (
        <GlassCard className="mb-6">
          <p className="text-sm text-emerald-500">{message}</p>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile */}
        <GlassCard>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
              <User className="h-5 w-5" />
            </div>
            <h3 className="card-title">Profile</h3>
          </div>
          <form onSubmit={handleUpdateName} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" value={user?.email ?? ""} disabled />
            </div>
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Update Profile"}
            </button>
          </form>
        </GlassCard>

        {/* Preferences */}
        <GlassCard>
          <h3 className="card-title mb-4">Preferences</h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Attendance Threshold</label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={50}
                  max={100}
                  step={1}
                  className="w-full accent-primary"
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                />
                <span className="w-14 text-right font-semibold">{threshold}%</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Subjects below this percentage are flagged as at risk.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700">
              <div>
                <p className="text-sm font-medium">Dark Mode</p>
                <p className="text-xs text-slate-400">Use a dark color theme</p>
              </div>
              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className={`relative h-6 w-11 rounded-full transition ${
                  darkMode ? "bg-primary" : "bg-slate-300 dark:bg-slate-600"
                }`}
                role="switch"
                aria-checked={darkMode}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                    darkMode ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700">
              <div>
                <p className="text-sm font-medium">Risk Notifications</p>
                <p className="text-xs text-slate-400">
                  Alert me when attendance drops below threshold
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifyRisk}
                onChange={(e) => setNotifyRisk(e.target.checked)}
                className="h-5 w-5 accent-primary"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700">
              <div>
                <p className="text-sm font-medium">Reminders</p>
                <p className="text-xs text-slate-400">
                  Remind me to log attendance regularly
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifyReminders}
                onChange={(e) => setNotifyReminders(e.target.checked)}
                className="h-5 w-5 accent-primary"
              />
            </div>

            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setDarkMode(theme !== "dark");
                toggleTheme();
              }}
            >
              Switch theme preview
            </button>

            <button type="submit" className="btn-primary w-full" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Preferences"}
            </button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}

