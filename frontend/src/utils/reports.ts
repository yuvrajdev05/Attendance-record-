import jsPDF from "jspdf";
import Papa from "papaparse";
import type { SubjectStat } from "@/types";

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportStatsCsv(stats: SubjectStat[]): void {
  const csv = Papa.unparse(
    stats.map((s) => ({
      subject: s.subject_name,
      code: s.subject_code,
      total_classes: s.total_classes,
      attended: s.attended,
      missed: s.missed,
      percentage: s.percentage,
      status: s.status,
    }))
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, `attendai-report-${new Date().toISOString().slice(0, 10)}.csv`);
}

export function exportStatsPdf(stats: SubjectStat[]): void {
  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(18);
  doc.setTextColor(99, 102, 241);
  doc.text("AttendAI — Attendance Report", 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 26);

  const headers = ["Subject", "Code", "Total", "Attended", "Missed", "%", "Status"];
  const startY = 38;
  const colWidths = [70, 30, 25, 30, 30, 25, 30];
  const rowHeight = 9;

  // Header row
  doc.setFillColor(99, 102, 241);
  doc.rect(14, startY, 220, rowHeight, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  let x = 16;
  headers.forEach((h, i) => {
    doc.text(h, x, startY + 6.5);
    x += colWidths[i];
  });

  // Body
  let y = startY + rowHeight;
  doc.setTextColor(30, 41, 59);
  stats.forEach((s, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(241, 245, 249);
      doc.rect(14, y, 220, rowHeight, "F");
    }
    const row = [
      s.subject_name,
      s.subject_code,
      String(s.total_classes),
      String(s.attended),
      String(s.missed),
      `${s.percentage}%`,
      s.status,
    ];
    x = 16;
    row.forEach((cell, i) => {
      doc.text(cell, x, y + 6.5);
      x += colWidths[i];
    });
    y += rowHeight;
  });

  doc.save(`attendai-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}

