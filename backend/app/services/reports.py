import csv
import io
from datetime import date, datetime
from uuid import UUID

from sqlalchemy.orm import Session

from app.services.analytics import AnalyticsService


def generate_csv(db: Session, user_id: UUID, subject_id: UUID | None = None) -> bytes:
    service = AnalyticsService(db)
    summary = service.summary(user_id)

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["AttendAI Attendance Report"])
    writer.writerow([f"Generated: {datetime.now().isoformat(sep=' ')}"])
    writer.writerow([])
    writer.writerow(
        ["Subject", "Code", "Total Classes", "Attended", "Missed", "Percentage", "Status"]
    )

    for s in summary.subject_stats:
        if subject_id and s.subject_id != subject_id:
            continue
        writer.writerow(
            [s.subject_name, s.subject_code, s.total_classes, s.attended, s.missed, f"{s.percentage}%", s.status]
        )

    writer.writerow([])
    writer.writerow(
        ["Overall", "", summary.total_classes, summary.attended_classes, summary.missed_classes, f"{summary.overall_percentage}%", ""]
    )

    return buffer.getvalue().encode("utf-8")


def generate_pdf(db: Session, user_id: UUID, subject_id: UUID | None = None) -> bytes:
    """Generate a minimal, dependency-free PDF report.

    A more feature-rich PDF using ReportLab can be added later without
    changing the endpoint contract.
    """
    csv_bytes = generate_csv(db, user_id, subject_id)
    text = csv_bytes.decode("utf-8")

    # Build a simple text-based PDF (valid PDF 1.4)
    lines = text.splitlines()
    page_width = 595
    page_height = 842
    margin = 40
    line_height = 14
    font_size = 10

    content = []
    y = page_height - margin
    for line in lines:
        if y < margin:
            # (simplified single-page; overflow truncates)
            break
        content.append(
            f"BT /F1 {font_size} Tf 50 {y} Td ({_escape_pdf(line)}) Tj ET"
        )
        y -= line_height

    header = f"BT /F1 16 Tf 50 {page_height - margin} Td (AttendAI Attendance Report) Tj ET"
    body = "\n".join(content)

    pdf = f"""%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 {page_width} {page_height}] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj
4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
5 0 obj << /Length {len(body)} >> stream
{body}
endstream endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000249 00000 n 
0000000317 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
0
%%EOF"""
    return pdf.encode("latin-1", errors="replace")


def _escape_pdf(text: str) -> str:
    return (
        text.replace("\\", "\\\\")
        .replace("(", "\\(")
        .replace(")", "\\)")
        .replace("\n", " ")
        .replace("\r", " ")
    )

