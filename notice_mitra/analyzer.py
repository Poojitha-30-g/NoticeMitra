
"""Rule-based notice analysis.

This first version deliberately uses readable Python rules rather than claiming
that a large language model understands every campus notice perfectly.
"""
import re
from dateutil import parser as date_parser

# Specific fee wording is checked before broad academic words such as
# "semester" or "registration". This prevents "semester fee" notices from
# being mistaken for examination notices.
FEE_KEYWORDS = [
    "fee", "fees", "tuition", "semester fee", "fee payment",
    "payment of fees", "pay the fee", "pay fee", "fee due", "fee dues",
    "outstanding dues", "late fee", "hostel fee", "mess fee",
    "examination fee", "registration fee", "payment deadline",
]

CATEGORY_RULES = {
    "Internship": ["internship", "intern", "summer research", "research internship"],
    "Placement": ["placement", "campus drive", "recruitment", "company hiring", "aptitude test"],
    "Workshop": ["workshop", "seminar", "webinar", "bootcamp"],
    "Project": ["project", "supervisor selection", "project form", "guide selection"],
    "Examination": ["exam", "examination", "hall ticket", "midterm", "end term"],
}
DATE_PATTERNS = [
    r"\b\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*,?\s*20\d{2}\b",
    r"\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?\s*,?\s*20\d{2}\b",
    r"\b\d{1,2}[/-]\d{1,2}[/-]20\d{2}\b",
]
ACTION_PATTERNS = [
    r"\bsubmit\b", r"\bregister\b", r"\bapply\b", r"\bpay\b",
    r"\bupload\b", r"\battend\b", r"\bchoose\b", r"\bcomplete\b",
    r"\breport\b", r"\bdownload\b",
]
URGENCY_WORDS = ["urgent", "immediately", "last date", "deadline", "within", "mandatory", "late submissions will not be accepted", "no extension"]


def _find_category(text):
    """Choose the most specific campus category using clear priority rules."""
    lower = re.sub(r"\s+", " ", text.lower())

    # Fee wording wins over broad words such as "semester" and "exam".
    if any(
        re.search(r"\b" + re.escape(keyword) + r"\b", lower)
        for keyword in FEE_KEYWORDS
    ):
        return "Fee"

    for category, keywords in CATEGORY_RULES.items():
        if any(keyword in lower for keyword in keywords):
            return category
    return "General Notice"


def _find_date(text):
    for pattern in DATE_PATTERNS:
        match = re.search(pattern, text, flags=re.IGNORECASE)
        if match:
            try:
                parsed = date_parser.parse(re.sub(r"(st|nd|rd|th)", "", match.group()), dayfirst=True)
                return parsed.date().isoformat(), match.group()
            except (ValueError, OverflowError):
                continue
    return None, None


def _find_field(text, labels):
    for label in labels:
        match = re.search(rf"{label}\s*[:\-]\s*([^\n.;]{{2,100}})", text, flags=re.IGNORECASE)
        if match:
            return match.group(1).strip()
    return "Not clearly mentioned"


def _make_actions(text, category, deadline):
    sentences = re.split(r"(?<=[.!?])\s+|\n+", text)
    actions = []
    labelled_actions = []
    other_actions = []
    for sentence in sentences:
        clean = sentence.strip(" •-\t")
        if not clean:
            continue
        has_action = any(
            re.search(pattern, clean, flags=re.IGNORECASE)
            for pattern in ACTION_PATTERNS
        )
        if not has_action:
            continue
        if re.search(r"\b(required action|action required)\s*:", clean, flags=re.IGNORECASE):
            labelled_actions.append(clean[:180])
        else:
            other_actions.append(clean[:180])

    # Explicit action labels are more useful than incidental instructions
    # mentioned earlier in the notice body.
    for action in labelled_actions + other_actions:
        if action not in actions:
            actions.append(action)
        if len(actions) == 4:
            break
    if not actions:
        actions.append(f"Review the {category.lower()} notice and confirm what you need to do.")
    if deadline:
        actions.append(f"Complete the required action before {deadline}.")
    return actions[:5]


def analyze_notice(text):
    """Return structured information from a notice, with honest uncertainty."""
    cleaned = re.sub(r"[ \t]+", " ", text).strip()
    if not cleaned:
        raise ValueError("Notice text is empty.")
    lines = [line.strip() for line in cleaned.splitlines() if line.strip()]
    title = lines[0][:110] if lines else "Campus Notice"
    category = _find_category(cleaned)
    deadline, matched_date = _find_date(cleaned)
    lower = cleaned.lower()
    urgent_hits = sum(word in lower for word in URGENCY_WORDS)
    if deadline and urgent_hits >= 1:
        urgency = "High"
    elif deadline:
        urgency = "Medium"
    else:
        urgency = "Needs review"
    department = _find_field(cleaned, [r"department", r"dept\.?"])
    venue = _find_field(cleaned, [r"venue", r"location"])
    eligibility = _find_field(cleaned, [r"eligibility", r"eligible students", r"for"])
    actions = _make_actions(cleaned, category, deadline)
    summary_source = " ".join(lines[1:4]) if len(lines) > 1 else cleaned
    summary = summary_source[:420]
    confidence = 92 if deadline and department != "Not clearly mentioned" else 78 if deadline else 55
    warnings = []
    if not deadline:
        warnings.append("No clear deadline was detected. Check the original notice before planning.")
    if department == "Not clearly mentioned":
        warnings.append("Department was not clearly identified.")
    return {
        "title": title,
        "category": category,
        "deadline": deadline,
        "deadline_text": matched_date or "No date detected",
        "urgency": urgency,
        "department": department,
        "venue": venue,
        "eligibility": eligibility,
        "required_action": actions[0],
        "actions": actions,
        "summary": summary,
        "confidence": confidence,
        "warnings": warnings,
        "detected_language": _language_hint(cleaned),
    }


def _language_hint(text):
    if re.search(r"[\u0C00-\u0C7F]", text):
        return "Telugu"
    if re.search(r"[\u0900-\u097F]", text):
        return "Hindi"
    return "English / mixed"
