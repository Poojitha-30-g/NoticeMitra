# NoticeMitra — Campus Notice Intelligence

**Making campus notices easier to understand and deadlines easier to manage.**

NoticeMitra is a web application I built to help students keep track of important information shared through college notices.

College notices often contain important dates, instructions and eligibility details in lengthy paragraphs. It can be easy to overlook a deadline or miss an action that needs to be completed. I wanted to build something that could make this information easier to find and organise.

With NoticeMitra, students can paste a notice or upload a text-based PDF, analyse its content, identify important details, save notices and keep track of upcoming deadlines.

### 🌐 Live Demo

**[Open NoticeMitra](https://noticemitra.onrender.com)**

**Source Code:** [GitHub Repository](https://github.com/Poojitha-30-g/NoticeMitra)

---

## Screenshots

Here is a look at the application and some of its main features.

### 1. Dashboard

The dashboard provides a starting point for adding and analysing campus notices.

![NoticeMitra Dashboard](screenshots/dashboard.png)

### 2. Notice Analysis

An example of how NoticeMitra extracts the category, department, deadline and required actions from an internship notice.

![Notice Analysis Result](screenshots/analysis-result.png)

### 3. My Notices and Deadlines

Saved notices can be accessed from one place, making it easier to review important information and upcoming deadlines.

![My Notices and Deadlines](screenshots/my-notices.png)

### 4. Dark Mode

The application also supports a dark theme for a more comfortable viewing experience.

![NoticeMitra Dark Mode](screenshots/dark-mode.png)

---

## What can you do with NoticeMitra?

- **Add notices:** Paste notice content or upload text-based PDF files up to 10 MB.
- **Analyse notices:** Identify the notice category, department, deadlines, venue, eligibility and required actions.
- **View summaries:** Get a shorter overview of the important information in a notice.
- **Track deadlines:** View upcoming dates through the deadline dashboard.
- **Save notices:** Keep analysed notices in a SQLite database and avoid duplicate entries.
- **Search notices:** Find saved notices using TF-IDF and cosine similarity.
- **Manage calendar events:** Download `.ics` files and use them with calendar applications.
- **Choose a language:** Use the dashboard in English, Hindi or Telugu.
- **Switch themes:** Choose between light and dark mode.

The application includes six sample notice categories: Examination, Internship, Placement, Fee, Workshop and Project.

## Technology Stack

I used the following technologies to build the application:

| Area | Technology |
|---|---|
| Backend | Python, Flask |
| Frontend | HTML, CSS, JavaScript |
| Database | SQLite |
| Search | Scikit-learn, TF-IDF |
| Similarity ranking | Cosine Similarity |
| PDF text extraction | pypdf |
| Production server | Gunicorn |
| Deployment | Render |

## How the Application Works

The application follows a simple workflow:

1. A student pastes a campus notice or uploads a text-based PDF.
2. The application extracts the notice text.
3. The analyzer identifies relevant information using predefined rules and keyword patterns.
4. Important details such as category, deadline, department and required actions are displayed.
5. The student can review and save the notice.
6. Saved notices can be searched, revisited and used to create calendar reminders.

### Search Implementation

For searching saved notices, I used Scikit-learn's TF-IDF vectorization and cosine similarity.

The search index is built from saved notices. Notice titles and categories receive additional weight so that relevant notices can rank higher in the results.

Search results are displayed according to their similarity ranking. I chose not to display raw similarity scores as percentages because they are not calibrated confidence probabilities.

## Project Structure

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
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── tests/
│   ├── test_analyzer.py
│   ├── test_database.py
│   └── test_search.py
├── screenshots/
├── data/
├── uploads/
├── requirements.txt
├── README.md
└── EXPLANATION.md
```

## Running the Project Locally

If you want to run NoticeMitra on your own system, follow these steps.

### Prerequisites

- Python 3.11 or later
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Poojitha-30-g/NoticeMitra.git
cd NoticeMitra
```

### 2. Create a virtual environment

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Start the application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000
```

To stop the application, press `Ctrl + C` in the terminal.

## Running the Tests

The project includes automated tests for the main application functionality.

Run the following command from the project directory:

```bash
python -m unittest discover -s tests -v
```

The tests cover:

- Classification of the six sample notice categories.
- Correct distinction between Fee and Examination notices.
- Deadline extraction.
- Required-action extraction.
- Empty notice validation.
- Saving notices and preventing duplicates.
- TF-IDF search ranking.
- Handling unrelated search queries.

**Latest verified result: 10 tests passed.**

## Deployment

NoticeMitra is deployed using Render and is accessible through a public URL.

**Live application:** https://noticemitra.onrender.com

The deployment uses:

- Python 3.11.11
- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app`

The application is connected to the GitHub repository, so future code updates can be deployed through Render.

## Current Limitations

There are a few things I would like to improve in future versions:

- Notice analysis currently uses rule-based extraction and keyword matching rather than a generative AI model.
- Extracted dates should be checked against the original notice.
- Confidence values are heuristic estimates, not calibrated machine-learning probabilities.
- PDF processing supports selectable text. Scanned PDFs requiring OCR are not currently supported.
- Hindi and Telugu support is available for dashboard labels and selected keyword hints, but the original notice is not automatically translated.
- User authentication and separate private notice libraries have not yet been implemented.
- The current Render free deployment uses temporary local storage, so saved SQLite data may not survive certain restarts or redeployments.

## Future Improvements

Some features I would like to work on next include:

- OCR support for scanned PDF notices.
- Better multilingual notice analysis.
- User registration and authentication.
- Separate notice libraries for individual users.
- Automated deadline reminders and notifications.
- Improved calendar integration.
- Evaluation datasets to measure classification and extraction accuracy.

---

## About the Project

NoticeMitra was built as a student project to explore how web development and basic machine-learning techniques can help solve a practical campus problem.

Working on it gave me hands-on experience with Flask, database integration, text processing, information extraction, search ranking, automated testing and deployment.

**Built with Python, Flask, JavaScript and Scikit-learn.**
