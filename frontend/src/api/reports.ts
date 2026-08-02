import { apiClient } from "./client";

export async function exportReport(
  format: "pdf" | "csv",
  params?: { subject_id?: string; from?: string; to?: string }
): Promise<Blob> {
  const { data } = await apiClient.get<Blob>("/reports/export", {
    params: { format, ...params },
    responseType: "blob",
  });
  return data;
}

