# NoticeMitra — Campus Notice Intelligence

NoticeMitra helps students turn long campus notices into clear next steps. Students can paste notice text or upload a text-based PDF, review extracted information, save the notice, search their saved library and add deadlines to a calendar.

## Features

- Paste notice text or upload a selectable-text PDF (10 MB maximum).
- Six sample notices: examination, internship, placement, fee, workshop and project.
- Rule-based category, date, department, venue, eligibility and action extraction.
- Summary, urgency, checklist, confidence estimate and uncertainty warnings.
- SQLite library with duplicate prevention and delete action.
- Deadline dashboard and TF-IDF search with title/category weighting and cosine-similarity ranking.
- Google Calendar event link and downloadable `.ics` calendar file.
- English, Hindi and Telugu dashboard interface.
- Light and dark themes; preferences are saved in the browser.
- Responsive layout for desktop and mobile.

## Technology

- Python 3 + Flask
- HTML, CSS and JavaScript
- SQLite
- Scikit-learn TF-IDF and cosine similarity
- pypdf for selectable-text PDF extraction
- Gunicorn and Render for deployment

## Project structure

```text
NoticeMitra/
├── app.py
├── notice_mitra/
│   ├── analyzer.py
│   ├── calendar_file.py
│   ├── database.py
│   ├── parser.py
│   ├── samples.py
│   └── search.py
├── templates/
│   └── index.html
├── static/
│   ├── css/style.css
│   └── js/app.js
├── tests/
├── data/
├── uploads/
├── requirements.txt
├── README.md
└── EXPLANATION.md
```

## Run locally (Ubuntu)

Open Terminal in the extracted project folder:

```bash
cd ~/Downloads/NoticeMitra
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000`.

To stop the server, press `Ctrl+C`.

## Run tests

In a second terminal:

```bash
cd ~/Downloads/NoticeMitra
source .venv/bin/activate
python -m unittest discover -s tests -v
```

## Search behaviour

NoticeMitra uses Scikit-learn TF-IDF and cosine similarity. The search index is built from saved notices only, with extra weight given to each notice title and category. The query is transformed using that same fitted vocabulary. Results are ranked internally; the interface does not display raw cosine values as percentages because those values are ranking signals, not calibrated probabilities.

## GitHub

Create an empty repository named `NoticeMitra`, then from the project folder:

```bash
git init
git add .
git commit -m "Build NoticeMitra campus notice intelligence system"
git branch -M main
git remote add origin https://github.com/Poojitha-30-g/NoticeMitra.git
git push -u origin main
```

If a remote is already configured, update it with `git remote set-url origin https://github.com/Poojitha-30-g/NoticeMitra.git`.

## Deploy on Render

1. Push the project to GitHub.
2. In Render, choose **New → Web Service** and connect the `NoticeMitra` repository.
3. Use:
   - Runtime: Python
   - Build command: `pip install -r requirements.txt`
   - Start command: `gunicorn app:app`
   - Environment variable: `PYTHON_VERSION=3.11.11`
4. Deploy. Render provides a public `onrender.com` URL.
5. SQLite data on an ephemeral filesystem may be lost when the service is replaced or redeployed. If your Render plan supports a persistent disk, attach one at `/var/data` and set `NOTICE_MITRA_DB_PATH=/var/data/notices.db`. The included `render.yaml` documents this intended path.

## Screenshots

Add your own screenshots after running the application:
- `screenshots/dashboard.png`
- `screenshots/analysis-result.png`
- `screenshots/my-notices.png`
- `screenshots/dark-mode.png`

## Limitations

- Date extraction uses readable patterns and should be checked against the original notice.
- The confidence value is a simple heuristic, not a calibrated machine-learning probability.
- The analyzer is rule-based; it is not a generative AI model.
- Hindi and Telugu are supported by dashboard translations and selected keyword hints, not full semantic understanding or automatic translation of the original notice.
- PDF extraction works with selectable text. Scanned-image OCR is not included.
- Google Calendar opens a prefilled event page; the user confirms and saves the event there.
- The `.ics` download is generated locally or from a saved notice.
- Search uses TF-IDF. Title and category fields receive extra weight; raw similarity values are not shown as percentages.

## Future improvements

- Add reliable OCR for scanned notices.
- Expand date formats and multilingual extraction rules.
- Add user accounts and private per-user notice libraries.
- Add reminder notifications and calendar sync.
- Add evaluation data to measure extraction accuracy.
