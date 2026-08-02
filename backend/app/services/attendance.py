from app.core.config import settings
from app.schemas.analytics import SubjectStat


def compute_percentage(attended: int, total: int) -> float:
    if total <= 0:
        return 0.0
    return round((attended / total) * 1000) / 10


def get_risk_status(percentage: float, threshold: int | None = None) -> str:
    threshold = threshold or settings.DEFAULT_THRESHOLD_PCT
    if percentage < threshold - 10:
        return "critical"
    if percentage < threshold:
        return "warning"
    return "safe"


def compute_subject_stat(
    subject_id,
    subject_name: str,
    subject_code: str,
    color: str,
    total: int,
    attended: int,
    threshold: int | None = None,
) -> SubjectStat:
    missed = total - attended
    percentage = compute_percentage(attended, total)
    return SubjectStat(
        subject_id=subject_id,
        subject_name=subject_name,
        subject_code=subject_code,
        color=color,
        total_classes=total,
        attended=attended,
        missed=missed,
        percentage=percentage,
        status=get_risk_status(percentage, threshold),
    )


def classes_needed_to_reach_target(
    attended: int, total: int, target: int
) -> int:
    """Number of consecutive classes to attend to reach `target` %."""
    if target <= 0:
        return 0
    if total <= 0:
        return 0
    if compute_percentage(attended, total) >= target:
        return 0
    t = target / 100
    return max(0, int(__import__("math").ceil((t * total - attended) / (1 - t))))

