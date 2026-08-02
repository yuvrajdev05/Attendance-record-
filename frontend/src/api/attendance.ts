import { apiClient } from "./client";
import type { AttendanceCreate, AttendanceRecord, AttendanceUpdate } from "@/types";

export async function getAttendance(params?: {
  subject_id?: string;
  from?: string;
  to?: string;
}): Promise<AttendanceRecord[]> {
  const { data } = await apiClient.get<AttendanceRecord[]>("/attendance", { params });
  return data;
}

export async function createAttendance(
  payload: AttendanceCreate
): Promise<AttendanceRecord> {
  const { data } = await apiClient.post<AttendanceRecord>("/attendance", payload);
  return data;
}

export async function updateAttendance(
  id: string,
  payload: AttendanceUpdate
): Promise<AttendanceRecord> {
  const { data } = await apiClient.patch<AttendanceRecord>(
    `/attendance/${id}`,
    payload
  );
  return data;
}

export async function deleteAttendance(id: string): Promise<void> {
  await apiClient.delete(`/attendance/${id}`);
}

