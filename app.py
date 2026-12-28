
"""NoticeMitra Flask application.

The routes in this file connect the browser interface to the Python services.
Keep business logic in notice_mitra/ so each part is easy to understand and test.
"""
import os
from flask import Flask, jsonify, render_template, request, send_file
from werkzeug.utils import secure_filename

from notice_mitra.analyzer import analyze_notice
from notice_mitra.calendar_file import build_ics
from notice_mitra.database import init_db, list_notices, save_notice, get_notice, delete_notice
from notice_mitra.parser import extract_pdf_text
from notice_mitra.samples import SAMPLE_NOTICES
from notice_mitra.search import search_notices

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024
app.config["UPLOAD_FOLDER"] = os.path.join(app.root_path, "uploads")
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

init_db()


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/samples")
def samples():
    return jsonify({"samples": SAMPLE_NOTICES})


@app.get("/api/notices")
def notices():
    return jsonify({"notices": list_notices()})


@app.post("/api/analyze")
def analyze():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify({"error": "Paste a notice or choose a sample before analysing."}), 400
    if len(text) > 12000:
        return jsonify({"error": "Notice text is too long. Please keep it under 12,000 characters."}), 400
    return jsonify({"analysis": analyze_notice(text)})


@app.post("/api/upload")
def upload():
    uploaded = request.files.get("file")
    if not uploaded or not uploaded.filename:
        return jsonify({"error": "Choose a PDF file first."}), 400
    filename = secure_filename(uploaded.filename)
    if not filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF files are supported in this version."}), 400
    try:
        text = extract_pdf_text(uploaded)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    if not text.strip():
        return jsonify({"error": "No selectable text was found. Scanned-image OCR is not enabled in this version. Please paste the notice text instead."}), 400
    return jsonify({"text": text[:12000], "filename": filename})


@app.post("/api/notices")
def create_notice():
    data = request.get_json(silent=True) or {}
    analysis = data.get("analysis") or {}
    source_text = (data.get("source_text") or "").strip()
    if not source_text or not analysis.get("title"):
        return jsonify({"error": "Analyse a notice before saving it."}), 400
    notice, created = save_notice(analysis, source_text)
    return jsonify({"notice": notice, "created": created, "message": "Notice saved to My Notices." if created else "This notice is already saved."})


@app.delete("/api/notices/<int:notice_id>")
def remove_notice(notice_id):
    if not delete_notice(notice_id):
        return jsonify({"error": "Notice not found."}), 404
    return jsonify({"message": "Notice deleted from My Notices."})


@app.get("/api/notices/<int:notice_id>/calendar")
def download_calendar(notice_id):
    notice = get_notice(notice_id)
    if not notice:
        return jsonify({"error": "Notice not found."}), 404
    if not notice.get("deadline"):
        return jsonify({"error": "This notice has no detected deadline to add to a calendar."}), 400
    content = build_ics(notice)
    from io import BytesIO
    return send_file(
        BytesIO(content.encode("utf-8")),
        mimetype="text/calendar",
        as_attachment=True,
        download_name="noticemitra-reminder.ics",
    )


@app.get("/api/search")
def search():
    query = (request.args.get("q") or "").strip()
    if not query:
        return jsonify({"results": [], "engine": "none"})
    results, engine = search_notices(query)
    return jsonify({"results": results, "engine": engine})


@app.errorhandler(413)
def file_too_large(_error):
    return jsonify({"error": "That file is larger than 10 MB. Please choose a smaller PDF."}), 413


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", "5000")), debug=True)
