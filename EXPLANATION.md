# NoticeMitra — Simple Project Explanation

## 1. What problem does it solve?

College notices are often long. Students may miss a deadline because the date, department, eligibility or required action is buried in the text. NoticeMitra extracts the important information and turns it into a checklist, a saved notice and a calendar reminder.

## 2. What happens when a user uses the website?

1. The browser loads `templates/index.html`.
2. `static/css/style.css` styles the dashboard.
3. `static/js/app.js` connects button clicks to Flask API routes.
4. Flask receives the text or PDF.
5. `notice_mitra/analyzer.py` detects the category, deadline and action details.
6. The browser displays the result.
7. When the user saves it, `notice_mitra/database.py` stores it in SQLite.
8. The dashboard requests saved notices and displays the library and deadlines.
9. Search uses TF-IDF with cosine similarity. Notice titles and categories receive extra weight so direct topic matches rank above unrelated notices.
10. Calendar functions create Google Calendar links or `.ics` files.

## 3. File-by-file guide

- `app.py`: Flask application and API routes. It receives browser requests and calls the Python services.
- `notice_mitra/analyzer.py`: Reads notice text and extracts title, category, date, department, venue, eligibility, urgency, summary and action checklist.
- `notice_mitra/parser.py`: Extracts selectable text from uploaded PDFs using pypdf.
- `notice_mitra/database.py`: Creates the SQLite table and handles saving, listing, finding and deleting notices. A content hash prevents saving identical text twice.
- `notice_mitra/search.py`: Ranks saved notices using TF-IDF and cosine similarity. It fits vocabulary and IDF values from saved notices, then transforms the query with the same vectorizer. Titles and categories receive extra weight.
- `notice_mitra/calendar_file.py`: Builds a standards-based `.ics` calendar event.
- `notice_mitra/samples.py`: Provides six demo campus notices.
- `templates/index.html`: Page structure, sections, forms, buttons and navigation.
- `static/css/style.css`: Colors, spacing, cards, responsive layout and dark theme.
- `static/js/app.js`: Language switching, theme preference, form events, API requests, rendering, saving, searching and calendar actions.
- `tests/`: Automated tests for six-category classification, fee priority, deadline extraction, required-action extraction, TF-IDF ranking and SQLite duplicate prevention.
- `requirements.txt`: Required Python packages.
- `render.yaml` and `Procfile`: Deployment configuration.
- `README.md`: Setup, features, commands, deployment and limitations.

## 4. Important functions

### `analyze_notice(text)`
This is the main analyzer function. It:
- Cleans the text.
- Chooses a category using keyword groups.
- Searches for supported date patterns.
- Looks for department, venue and eligibility labels.
- Builds a short list of actions.
- Estimates urgency and confidence.
- Adds warnings when important information is missing.

### `save_notice(analysis, source_text)`
This function:
- Creates a SHA-256 hash from the source notice.
- Checks whether the same notice is already saved.
- Inserts the notice into SQLite if it is new.
- Returns the saved row and whether it was newly created.

### `search_notices(query)`
This function:
- Loads saved notices.
- Creates searchable text from title, category, department, summary and original notice text.
- Gives title and category extra weight.
- Fits TF-IDF on saved notices only, then transforms the query with the same vocabulary.
- Uses cosine similarity to rank results without presenting raw scores as percentages.

### `build_ics(notice)`
This function:
- Converts the detected deadline into calendar date format.
- Creates a one-day calendar event.
- Escapes text fields so commas and line breaks do not break the file.
- Returns `.ics` text for download.

## 5. Why these technologies?

- Flask: small Python web framework that connects the frontend and backend.
- HTML: defines page content and controls.
- CSS: makes the interface clean and responsive.
- JavaScript: makes the page interactive without full page reloads.
- SQLite: stores saved notices in one local database file.
- Scikit-learn TF-IDF: gives a lightweight text-search baseline.
- pypdf: extracts text from selectable-text PDF documents.

## 6. Limitations to explain honestly

This is a student project prototype. The analyzer uses rules and supported patterns, so it can miss unusual date formats or interpret ambiguous text incorrectly. Users should verify extracted dates against the original notice. Scanned PDFs need OCR, which is not included. Search uses TF-IDF word matching, so it may not recognise synonyms as well as a semantic embedding model.

## 7. Two-minute recruiter explanation

"NoticeMitra is a campus notice intelligence web application built using Python Flask, HTML, CSS, JavaScript and SQLite. Students receive long notices in PDFs or forwarded text and can miss important deadlines. The user can paste notice text or upload a text-based PDF. The backend extracts the text and a Python analysis module identifies the notice category, deadline, department, eligibility and required actions. It displays a summary, urgency level, confidence estimate and checklist. Students can save notices in SQLite, view upcoming deadlines, search their saved notices using TF-IDF, and download an .ics reminder or open a prefilled Google Calendar event. The dashboard supports English, Hindi and Telugu interface labels and light and dark themes. The current analyzer is rule-based, so I show uncertainty warnings rather than claiming perfect extraction. The search feature uses TF-IDF with cosine similarity and extra weighting for titles and categories."

## 8. Interview practice questions

1. Why did you choose Flask instead of Streamlit?
   - Flask gives more control over a custom HTML, CSS and JavaScript interface while keeping Python for backend logic.

2. Why use SQLite?
   - It is lightweight, file-based and suitable for a small single-service project prototype.

3. What is TF-IDF?
   - It gives higher weight to words that are useful for distinguishing one document from others, then similarity compares notice vectors.

4. Why is date extraction not always certain?
   - Notices can use many formats and dates can be ambiguous. The project uses supported patterns and shows warnings.

5. What is an ICS file?
   - It is a standard calendar event file that calendar applications can import.
