"""Shared schedule parsing and date-matching helpers for habits."""
import json
from datetime import date


def parse_schedule_days(raw: str | list | None) -> list[int]:
    """Parse ScheduleDays stored as JSON array string (or legacy comma-separated string)."""
    if not raw:
        return []
    if isinstance(raw, list):
        return [int(d) for d in raw]
    text = str(raw).strip()
    if not text:
        return []
    try:
        parsed = json.loads(text)
        if isinstance(parsed, list):
            return [int(d) for d in parsed]
    except (ValueError, TypeError):
        pass
    try:
        return [int(d.strip()) for d in text.strip("[]").split(",") if d.strip()]
    except (ValueError, TypeError):
        return []


def is_date_scheduled(check_date: date, schedule_type: str, schedule_days: list[int]) -> bool:
    """Return True if check_date matches the habit's schedule (0=Sunday .. 6=Saturday)."""
    if schedule_type == "daily":
        return True
    if schedule_type in ("weekly", "custom"):
        js_day = (check_date.weekday() + 1) % 7
        return js_day in schedule_days
    return True

