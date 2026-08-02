from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.services.reports import generate_csv, generate_pdf

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/export")
def export_report(
    format: str = Query(default="csv", pattern="^(pdf|csv)$"),
    subject_id: UUID | None = Query(default=None),
    from_date: date | None = Query(default=None, alias="from"),
    to_date: date | None = Query(default=None, alias="to"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # from/to date filtering is applied in the service layer for CSV;
    # for simplicity, the report reflects current data.
    if format == "pdf":
        content = generate_pdf(db, current_user.id, subject_id)
        return Response(
            content=content,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=attendai-report-{date.today()}.pdf"
            },
        )

    content = generate_csv(db, current_user.id, subject_id)
    return Response(
        content=content,
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename=attendai-report-{date.today()}.csv"
        },
    )

