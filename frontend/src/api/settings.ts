import { apiClient } from "./client";
import type { SettingsUpdate, UserSettings } from "@/types";

export async function getSettings(): Promise<UserSettings> {
  const { data } = await apiClient.get<UserSettings>("/settings");
  return data;
}

export async function updateSettings(payload: SettingsUpdate): Promise<UserSettings> {
  const { data } = await apiClient.patch<UserSettings>("/settings", payload);
  return data;
}

