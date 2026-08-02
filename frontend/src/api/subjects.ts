import { apiClient } from "./client";
import type { Subject, SubjectCreate, SubjectUpdate } from "@/types";

export async function getSubjects(): Promise<Subject[]> {
  const { data } = await apiClient.get<Subject[]>("/subjects");
  return data;
}

export async function getSubject(id: string): Promise<Subject> {
  const { data } = await apiClient.get<Subject>(`/subjects/${id}`);
  return data;
}

export async function createSubject(payload: SubjectCreate): Promise<Subject> {
  const { data } = await apiClient.post<Subject>("/subjects", payload);
  return data;
}

export async function updateSubject(
  id: string,
  payload: SubjectUpdate
): Promise<Subject> {
  const { data } = await apiClient.patch<Subject>(`/subjects/${id}`, payload);
  return data;
}

export async function deleteSubject(id: string): Promise<void> {
  await apiClient.delete(`/subjects/${id}`);
}

