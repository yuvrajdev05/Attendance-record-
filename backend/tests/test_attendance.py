"""Unit tests for attendance business logic."""
import pytest

from app.services.attendance import (
    classes_needed_to_reach_target,
    compute_percentage,
    get_risk_status,
)


def test_compute_percentage():
    assert compute_percentage(3, 4) == 75.0
    assert compute_percentage(0, 0) == 0.0
    assert compute_percentage(1, 3) == 33.3


@pytest.mark.parametrize(
    "percentage,expected",
    [
        (90, "safe"),
        (75, "safe"),
        (74, "warning"),
        (64.9, "critical"),
        (60, "critical"),
    ],
)
def test_get_risk_status(percentage, expected):
    assert get_risk_status(percentage, threshold=75) == expected


def test_classes_needed_to_reach_target():
    # 3 of 4 (75%) already at target
    assert classes_needed_to_reach_target(3, 4, 75) == 0
    # 2 of 4 (50%) needs 4 more to reach 75%
    # (2+n)/(4+n) >= 0.75 -> n = 4
    assert classes_needed_to_reach_target(2, 4, 75) == 4
    # 0 of 0
    assert classes_needed_to_reach_target(0, 0, 75) == 0

