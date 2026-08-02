import { apiClient } from "./client";
import type { AnalyticsSummary, SubjectAnalytics } from "@/types";

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const { data } = await apiClient.get<AnalyticsSummary>("/analytics/summary");
  return data;
}

export async function getSubjectAnalytics(id: string): Promise<SubjectAnalytics> {
  const { data } = await apiClient.get<SubjectAnalytics>(`/analytics/subjects/${id}`);
  return data;
}

export async function getCalendarData(params?: {
  from?: string;
  to?: string;
}): Promise<Record<string, number>> {
  const { data } = await apiClient.get<Record<string, number>>("/attendance/calendar", {
    params,
  });
  return data;
}

