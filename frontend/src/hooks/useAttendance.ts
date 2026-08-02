import { useCallback, useEffect, useState } from "react";
import { attendanceApi } from "@/api";
import type { AttendanceCreate, AttendanceRecord } from "@/types";

interface UseAttendanceOptions {
  subjectId?: string;
  from?: string;
  to?: string;
}

export function useAttendance(options: UseAttendanceOptions = {}) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await attendanceApi.getAttendance(options);
      setRecords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load attendance");
    } finally {
      setIsLoading(false);
    }
  }, [options.subjectId, options.from, options.to]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const addRecord = useCallback(async (payload: AttendanceCreate) => {
    const record = await attendanceApi.createAttendance(payload);
    setRecords((prev) => [record, ...prev]);
    return record;
  }, []);

  const updateRecord = useCallback(
    async (id: string, payload: { attended?: boolean; note?: string }) => {
      const updated = await attendanceApi.updateAttendance(id, payload);
      setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));
      return updated;
    },
    []
  );

  const removeRecord = useCallback(async (id: string) => {
    await attendanceApi.deleteAttendance(id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { records, isLoading, error, refresh: fetchRecords, addRecord, updateRecord, removeRecord };
}

