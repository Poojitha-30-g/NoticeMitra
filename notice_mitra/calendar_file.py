
"""Build a calendar event file (.ics) from a saved notice."""
from datetime import datetime, timedelta


def _escape(value):
    return str(value or "").replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")


def build_ics(notice):
    deadline = notice["deadline"].replace("-", "")
    date_obj = datetime.strptime(deadline, "%Y%m%d")
    next_day = (date_obj + timedelta(days=1)).strftime("%Y%m%d")
    stamp = datetime.utcnow().strftime("%Y%m%dT%H%M%SZ")
    lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NoticeMitra//Campus Notice//EN",
        "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
        f"UID:noticemitra-{notice['id']}@noticemitra",
        f"DTSTAMP:{stamp}", f"DTSTART;VALUE=DATE:{deadline}",
        f"DTEND;VALUE=DATE:{next_day}",
        f"SUMMARY:{_escape(notice.get('title') or 'Campus deadline')}",
        f"DESCRIPTION:{_escape(notice.get('required_action') or notice.get('summary'))}",
        "END:VEVENT", "END:VCALENDAR", ""
    ]
    return "\r\n".join(lines)
