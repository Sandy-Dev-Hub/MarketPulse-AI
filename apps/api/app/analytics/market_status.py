from __future__ import annotations

from datetime import date, datetime, time, timezone
from zoneinfo import ZoneInfo

IST = ZoneInfo("Asia/Kolkata")
ET = ZoneInfo("America/New_York")

# Small representative holiday calendar (fixed-date major holidays)
NSE_FIXED_HOLIDAYS: set[tuple[int, int]] = {
    (1, 26),   # Republic Day
    (5, 1),    # Maharashtra Day
    (8, 15),   # Independence Day
    (10, 2),   # Gandhi Jayanti
    (12, 25),  # Christmas
}

NYSE_FIXED_HOLIDAYS: set[tuple[int, int]] = {
    (1, 1),    # New Year's Day
    (6, 19),   # Juneteenth
    (7, 4),    # Independence Day
    (12, 25),  # Christmas
}


def _check_exchange(
    name: str,
    tz: ZoneInfo,
    open_time: time,
    close_time: time,
    holidays: set[tuple[int, int]],
    now_utc: datetime,
) -> dict:
    local_dt = now_utc.astimezone(tz)
    local_date: date = local_dt.date()
    local_time: time = local_dt.time()

    is_weekend = local_dt.weekday() >= 5
    is_holiday = (local_date.month, local_date.day) in holidays
    is_within_hours = open_time <= local_time < close_time
    is_open = (not is_weekend) and (not is_holiday) and is_within_hours

    if is_open:
        reason = "Regular trading session"
    elif is_weekend:
        reason = "Weekend"
    elif is_holiday:
        reason = "Exchange holiday"
    elif local_time < open_time:
        reason = "Pre-market"
    else:
        reason = "After-hours"

    return {
        "exchange": name,
        "timezone": tz.key,
        "is_open": is_open,
        "status": "OPEN" if is_open else "CLOSED",
        "reason": reason,
        "local_time": local_dt.isoformat(),
        "session_hours": f"{open_time.strftime('%H:%M')}-{close_time.strftime('%H:%M')}",
    }


def get_market_status(now: datetime | None = None) -> dict:
    """Return open/closed status for NSE (IST) and NYSE/NASDAQ (ET)."""
    now_utc = now.astimezone(timezone.utc) if now is not None else datetime.now(timezone.utc)
    if now_utc.tzinfo is None:
        now_utc = now_utc.replace(tzinfo=timezone.utc)

    nse = _check_exchange(
        name="NSE",
        tz=IST,
        open_time=time(9, 15),
        close_time=time(15, 30),
        holidays=NSE_FIXED_HOLIDAYS,
        now_utc=now_utc,
    )
    nyse = _check_exchange(
        name="NYSE",
        tz=ET,
        open_time=time(9, 30),
        close_time=time(16, 0),
        holidays=NYSE_FIXED_HOLIDAYS,
        now_utc=now_utc,
    )
    return {
        "as_of": now_utc.isoformat(),
        "markets": {
            "NSE": nse,
            "NYSE": nyse,
        },
    }
