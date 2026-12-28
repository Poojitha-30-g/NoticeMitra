"""Search saved notices with a small, readable TF-IDF pipeline.

Titles and categories are repeated deliberately so they have more influence
than long notice bodies. The vectorizer learns its vocabulary and IDF values
from saved notices only; the user's query is transformed afterwards.
"""
import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from notice_mitra.database import list_notices

# Common words that do not help distinguish one campus notice from another.
SEARCH_STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "before", "by", "for",
    "from", "in", "is", "it", "of", "on", "or", "the", "to", "with",
    "your", "our", "all", "students", "student", "please", "must",
}


def _clean_text(value):
    """Keep useful words and normalise punctuation before vectorising."""
    return re.sub(r"[^a-z0-9]+", " ", str(value or "").lower()).strip()


def _document_for_search(notice):
    """Build one searchable document, giving title/category extra weight."""
    title = _clean_text(notice.get("title"))
    category = _clean_text(notice.get("category"))
    department = _clean_text(notice.get("department"))
    summary = _clean_text(notice.get("summary"))
    source_text = _clean_text(notice.get("source_text"))

    # Repeating these short fields is a simple, explainable field-weighting
    # technique: title x5, category x4, summary x2, then the full notice text.
    return " ".join([
        title, title, title, title, title,
        category, category, category, category,
        summary, summary,
        department,
        source_text,
    ])


def search_notices(query):
    """Return saved notices ranked by cosine similarity to the query."""
    notices = list_notices()
    clean_query = _clean_text(query)
    if not notices or not clean_query:
        return [], "TF-IDF"

    documents = [_document_for_search(item) for item in notices]
    vectorizer = TfidfVectorizer(
        stop_words=sorted(SEARCH_STOP_WORDS),
        ngram_range=(1, 2),
        sublinear_tf=True,
        token_pattern=r"(?u)\b[a-z][a-z0-9]+\b",
    )

    try:
        document_vectors = vectorizer.fit_transform(documents)
        query_vector = vectorizer.transform([clean_query])
        scores = cosine_similarity(query_vector, document_vectors).ravel()
    except ValueError:
        # This happens when all notice text consists only of stop words.
        scores = [0.0] * len(notices)

    ranked = sorted(
        zip(notices, scores),
        key=lambda pair: float(pair[1]),
        reverse=True,
    )

    results = []
    for item, score in ranked[:8]:
        # Do not expose a percentage: TF-IDF cosine values are ranking signals,
        # not calibrated probabilities or user-facing relevance percentages.
        if float(score) <= 0:
            continue
        results.append({
            key: item.get(key)
            for key in ("id", "title", "category", "deadline", "urgency", "summary")
        })
    return results, "TF-IDF"
