from datetime import date, datetime, time, timedelta, timezone
from typing import Optional

IST = timezone(timedelta(hours=5, minutes=30))


def today_ist() -> date:
    return datetime.now(IST).date()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def ist_date_bounds_to_utc(
    from_date: Optional[date],
    to_date: Optional[date],
    days: Optional[int],
) -> tuple[Optional[datetime], Optional[datetime]]:
    if from_date or to_date:
        start_dt = (
            datetime.combine(from_date, time.min, tzinfo=IST).astimezone(timezone.utc)
            if from_date
            else None
        )
        end_dt = (
            datetime.combine(to_date + timedelta(days=1), time.min, tzinfo=IST).astimezone(
                timezone.utc
            )
            if to_date
            else None
        )
        return start_dt, end_dt

    if days and days > 0:
        today = today_ist()
        start_date = today - timedelta(days=days - 1)
        start_dt = datetime.combine(start_date, time.min, tzinfo=IST).astimezone(timezone.utc)
        end_dt = datetime.combine(today + timedelta(days=1), time.min, tzinfo=IST).astimezone(
            timezone.utc
        )
        return start_dt, end_dt

    return None, None
