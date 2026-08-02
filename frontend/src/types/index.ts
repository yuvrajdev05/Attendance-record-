// ---- Auth ----
export interface User {
  id: string;
  full_name: string;
  email: string;
  role: "student" | "admin";
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  reset_token?: string | null;
  dev_mode?: boolean;
}

export interface ResetPasswordPayload {
  token: string;
  new_password: string;
}

// ---- Subjects ----
export interface Subject {
  id: string;
  user_id: string;
  name: string;
  code: string;
  instructor: string | null;
  color: string;
  created_at: string;
}

export interface SubjectCreate {
  name: string;
  code: string;
  instructor?: string | null;
  color?: string;
}

export interface SubjectUpdate {
  name?: string;
  code?: string;
  instructor?: string | null;
  color?: string;
}

// ---- Attendance ----
export interface AttendanceRecord {
  id: string;
  user_id: string;
  subject_id: string;
  attended: boolean;
  date: string;
  note: string | null;
  created_at: string;
}

export interface AttendanceCreate {
  subject_id: string;
  attended: boolean;
  date?: string;
  note?: string;
}

export interface AttendanceUpdate {
  attended?: boolean;
  date?: string;
  note?: string | null;
}

// ---- Analytics ----
export interface SubjectStat {
  subject_id: string;
  subject_name: string;
  subject_code: string;
  color: string;
  total_classes: number;
  attended: number;
  missed: number;
  percentage: number;
  status: "safe" | "warning" | "critical";
}

export interface AnalyticsSummary {
  total_subjects: number;
  total_classes: number;
  attended_classes: number;
  missed_classes: number;
  overall_percentage: number;
  at_risk_subjects: number;
  subject_stats: SubjectStat[];
}

export interface DailyTrend {
  date: string;
  attended: number;
  missed: number;
}

export interface SubjectAnalytics {
  subject: Subject;
  stats: SubjectStat;
  trend: DailyTrend[];
}

// ---- Notifications ----
export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "risk" | "info" | "warning" | "success";
  is_read: boolean;
  created_at: string;
}

// ---- Settings ----
export interface UserSettings {
  id: string;
  user_id: string;
  dark_mode: boolean;
  threshold_pct: number;
  notification_prefs: Record<string, boolean>;
}

export interface SettingsUpdate {
  dark_mode?: boolean;
  threshold_pct?: number;
  notification_prefs?: Record<string, boolean>;
}

// ---- Misc ----
export interface ApiError {
  detail: string | Record<string, unknown>;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

