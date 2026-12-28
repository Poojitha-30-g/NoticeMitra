/* NoticeMitra browser behaviour: UI events and API calls live here. */
const $ = (selector) => document.querySelector(selector);
let currentAnalysis = null;
let currentSourceText = "";
let samples = [];
let toastTimer;

const translations = {
  en: {
    tagline:"Never miss a campus deadline",dashboard:"Dashboard",myNotices:"My Notices",deadlines:"Deadlines",calendar:"Calendar",language:"Multilingual",
    saved:"Saved notices",organised:"Organised in one place",urgent:"High urgency",attention:"Needs your attention",dated:"Notices with deadlines",detected:"Dates detected from notices",
    welcome:"Your campus, in control.",welcomeSub:"Turn information into action.",intakeKicker:"NOTICE INTAKE",addNotice:"Add a Notice",intakeHelp:"Upload or paste any campus notice. We'll organise the important details for you.",
    trySample:"Try NoticeMitra with a sample notice",chooseSample:"Choose a sample notice",loadSample:"Load sample",dropPdf:"Drop your PDF here or browse files",pdfHelp:"PDF up to 10 MB · Text-based PDFs supported",noFile:"No file selected",
    pasteNotice:"Or paste notice text",privateNote:"Private workspace · No external AI API",analyze:"Analyse Notice",privacy:"Your notices stay in this workspace. No external AI API is used.",
    madeClear:"YOUR NOTICE, MADE CLEAR",readyTitle:"Ready to understand your next notice?",readyText:"Paste a notice or upload a PDF. NoticeMitra will bring deadlines, actions and important details into focus.",
    stepAdd:"Add notice",stepAnalyze:"Analyse",stepAct:"Take action",stayAhead:"STAY AHEAD",deadlineDash:"Deadline Dashboard",deadlineHelp:"Upcoming dates from your saved notices",viewAll:"View all →",search:"Search notices",emptyDeadlines:"Save a notice with a detected deadline to see it here.",
    yourLibrary:"YOUR LIBRARY",libraryHelp:"Every notice you save appears here. Analyse a notice, then choose “Save Notice to My Notices”.",savedHere:"📍 Your saved notices live here",savedHereHelp:"After saving, your notice cards appear below. Open this section anytime to find them again.",
    emptyLibrary:"Your library is empty. Analyse a notice and select “Save Notice to My Notices”.",planAhead:"PLAN AHEAD",calendarReminders:"Calendar & Reminders",calendarHelp:"Download calendar reminders from saved notices with a detected deadline.",
    calendarWhat:"What is an .ics file?",calendarWhatHelp:"It is a calendar event file. Download it, then open or import it in Google Calendar, Apple Calendar or Outlook.",
    emptyCalendar:"Saved notices with deadlines will appear here.",languageSupport:"LANGUAGE SUPPORT",multiTitle:"Multilingual Interface",
    multiHelp:"Choose English, Hindi or Telugu for dashboard labels and instructions. Original notice text is not automatically translated.",
    save:"Save Notice to My Notices",google:"Add to Google Calendar",download:"Download .ics Calendar File",delete:"Delete notice",deadline:"DEADLINE",action:"REQUIRED ACTION",
    summary:"SUMMARY",checklist:"Action Checklist",department:"Department",venue:"Venue",eligibility:"Eligibility",nextSteps:"NEXT STEPS",
    savedSuccess:"Notice saved successfully in My Notices.",duplicate:"This notice is already saved in My Notices.",downloaded:"Calendar reminder downloaded.",deleted:"Notice deleted from My Notices.",
    noDeadline:"No deadline detected. Check the original notice before adding a reminder.",noNotices:"No saved notices yet.",searchEmpty:"No matching saved notices found.",
    confirmDelete:"Delete this saved notice?",daysLeft:"days left",dueToday:"Due today",overdue:"days overdue",noticeCount:"notices",confidence:"Confidence",darkMode:"Dark mode",lightMode:"Light mode",
    searchPlaceholder:"Search saved notices...",analyzing:"Analysing notice...",saving:"Saving...",error:"Something went wrong. Please try again.",
    selected:"Selected:",analysisComplete:"Analysis complete",detectedLanguage:"Detected language",warnings:"Please review",engine:"Search method"
  },
  hi: {
    tagline:"कैंपस की कोई अंतिम तिथि न चूकें",dashboard:"डैशबोर्ड",myNotices:"मेरे नोटिस",deadlines:"अंतिम तिथियाँ",calendar:"कैलेंडर",language:"बहुभाषी",
    saved:"सहेजे गए नोटिस",organised:"एक ही जगह व्यवस्थित",urgent:"अत्यावश्यक",attention:"आपके ध्यान की आवश्यकता",dated:"अंतिम तिथि वाले नोटिस",detected:"नोटिस से मिली तारीखें",
    welcome:"आपका कैंपस, अब आपके नियंत्रण में।",welcomeSub:"जानकारी को काम में बदलें।",intakeKicker:"नोटिस जोड़ें",addNotice:"नोटिस जोड़ें",intakeHelp:"कैंपस नोटिस अपलोड करें या टेक्स्ट पेस्ट करें। हम ज़रूरी जानकारी व्यवस्थित करेंगे।",
    trySample:"नमूना नोटिस से आज़माएँ",chooseSample:"नमूना नोटिस चुनें",loadSample:"लोड करें",dropPdf:"PDF यहाँ छोड़ें या फ़ाइल चुनें",pdfHelp:"10 MB तक PDF · टेक्स्ट वाले PDF समर्थित",noFile:"कोई फ़ाइल नहीं चुनी गई",
    pasteNotice:"या नोटिस का टेक्स्ट पेस्ट करें",privateNote:"निजी कार्यक्षेत्र · बाहरी AI API नहीं",analyze:"नोटिस का विश्लेषण करें",privacy:"आपके नोटिस इसी कार्यक्षेत्र में रहते हैं। कोई बाहरी AI API उपयोग नहीं होती।",
    madeClear:"आपका नोटिस, स्पष्ट रूप में",readyTitle:"अपने अगले नोटिस को समझने के लिए तैयार हैं?",readyText:"नोटिस पेस्ट करें या PDF अपलोड करें। NoticeMitra महत्वपूर्ण तारीखें और काम स्पष्ट करेगा।",
    stepAdd:"नोटिस जोड़ें",stepAnalyze:"विश्लेषण करें",stepAct:"कार्रवाई करें",stayAhead:"समय से आगे रहें",deadlineDash:"अंतिम तिथियों का डैशबोर्ड",deadlineHelp:"आपके सहेजे गए नोटिस की आने वाली तारीखें",viewAll:"सभी देखें →",search:"नोटिस खोजें",emptyDeadlines:"यहाँ देखने के लिए अंतिम तिथि वाला नोटिस सहेजें।",
    yourLibrary:"आपकी लाइब्रेरी",libraryHelp:"आपके सहेजे गए सभी नोटिस यहाँ दिखाई देंगे। नोटिस का विश्लेषण करें और “मेरे नोटिस में सहेजें” चुनें।",savedHere:"📍 आपके सहेजे गए नोटिस यहाँ मिलेंगे",savedHereHelp:"सहेजने के बाद नोटिस कार्ड नीचे दिखाई देंगे। उन्हें फिर से देखने के लिए कभी भी यहाँ आएँ।",
    emptyLibrary:"अभी कोई नोटिस सहेजा नहीं गया है। नोटिस का विश्लेषण करें और “मेरे नोटिस में सहेजें” चुनें।",planAhead:"पहले से योजना बनाएँ",calendarReminders:"कैलेंडर और रिमाइंडर",calendarHelp:"सहेजे गए नोटिस की अंतिम तिथियों के लिए कैलेंडर रिमाइंडर डाउनलोड करें।",
    calendarWhat:".ics फ़ाइल क्या है?",calendarWhatHelp:"यह कैलेंडर इवेंट फ़ाइल है। इसे डाउनलोड करें और Google Calendar, Apple Calendar या Outlook में खोलें या इम्पोर्ट करें।",
    emptyCalendar:"अंतिम तिथि वाले सहेजे गए नोटिस यहाँ दिखाई देंगे।",languageSupport:"भाषा सहायता",multiTitle:"बहुभाषी इंटरफ़ेस",
    multiHelp:"डैशबोर्ड के लेबल और निर्देशों के लिए अंग्रेज़ी, हिंदी या तेलुगु चुनें। मूल नोटिस का टेक्स्ट अपने आप अनुवादित नहीं होता।",
    save:"मेरे नोटिस में सहेजें",google:"Google Calendar में जोड़ें",download:".ics कैलेंडर फ़ाइल डाउनलोड करें",delete:"नोटिस हटाएँ",deadline:"अंतिम तिथि",action:"ज़रूरी कार्रवाई",
    summary:"सारांश",checklist:"कार्रवाई सूची",department:"विभाग",venue:"स्थान",eligibility:"पात्रता",nextSteps:"अगले कदम",
    savedSuccess:"नोटिस सफलतापूर्वक मेरे नोटिस में सहेजा गया।",duplicate:"यह नोटिस पहले से मेरे नोटिस में सहेजा गया है।",downloaded:"कैलेंडर रिमाइंडर डाउनलोड हो गया।",
    deleted:"नोटिस मेरे नोटिस से हटा दिया गया।",noDeadline:"अंतिम तिथि नहीं मिली। रिमाइंडर जोड़ने से पहले मूल नोटिस जाँचें।",noNotices:"अभी कोई नोटिस सहेजा नहीं गया है।",
    searchEmpty:"कोई मिलता-जुलता सहेजा गया नोटिस नहीं मिला।",confirmDelete:"क्या आप यह सहेजा गया नोटिस हटाना चाहते हैं?",daysLeft:"दिन शेष",dueToday:"आज अंतिम तिथि",overdue:"दिन पहले अंतिम तिथि",
    noticeCount:"नोटिस",confidence:"विश्वास स्तर",searchPlaceholder:"सहेजे गए नोटिस खोजें...",analyzing:"नोटिस का विश्लेषण हो रहा है...",saving:"सहेजा जा रहा है...",error:"कुछ गलत हुआ। कृपया फिर प्रयास करें।",
    selected:"चुना गया:",analysisComplete:"विश्लेषण पूरा",detectedLanguage:"पहचानी गई भाषा",warnings:"कृपया जाँचें",engine:"खोज विधि"
  },
  te: {
    tagline:"క్యాంపస్ గడువును ఎప్పుడూ మిస్ అవ్వకండి",dashboard:"డాష్‌బోర్డ్",myNotices:"నా నోటీసులు",deadlines:"గడువు తేదీలు",calendar:"క్యాలెండర్",language:"బహుభాషా",
    saved:"సేవ్ చేసిన నోటీసులు",organised:"ఒకేచోట క్రమబద్ధంగా",urgent:"అత్యవసరం",attention:"మీ దృష్టి అవసరం",dated:"గడువు ఉన్న నోటీసులు",detected:"నోటీసుల్లో గుర్తించిన తేదీలు",
    welcome:"మీ క్యాంపస్, మీ నియంత్రణలో.",welcomeSub:"సమాచారాన్ని చర్యగా మార్చండి.",intakeKicker:"నోటీసు జోడించండి",addNotice:"నోటీసు జోడించండి",intakeHelp:"క్యాంపస్ నోటీసును అప్‌లోడ్ చేయండి లేదా టెక్స్ట్‌ను పేస్ట్ చేయండి. ముఖ్యమైన వివరాలను క్రమబద్ధం చేస్తాము.",
    trySample:"నమూనా నోటీసుతో ప్రయత్నించండి",chooseSample:"నమూనా నోటీసును ఎంచుకోండి",loadSample:"లోడ్ చేయండి",dropPdf:"PDF ఇక్కడ వదలండి లేదా ఫైల్ ఎంచుకోండి",pdfHelp:"10 MB వరకు PDF · టెక్స్ట్ PDFలకు మద్దతు",noFile:"ఫైల్ ఎంచుకోలేదు",
    pasteNotice:"లేదా నోటీసు టెక్స్ట్‌ను పేస్ట్ చేయండి",privateNote:"వ్యక్తిగత వర్క్‌స్పేస్ · బాహ్య AI API లేదు",analyze:"నోటీసును విశ్లేషించండి",privacy:"మీ నోటీసులు ఈ వర్క్‌స్పేస్‌లోనే ఉంటాయి. బాహ్య AI API ఉపయోగించబడదు.",
    madeClear:"మీ నోటీసు, స్పష్టంగా",readyTitle:"మీ తదుపరి నోటీసును అర్థం చేసుకోవడానికి సిద్ధంగా ఉన్నారా?",readyText:"నోటీసు టెక్స్ట్‌ను పేస్ట్ చేయండి లేదా PDF అప్‌లోడ్ చేయండి. ముఖ్యమైన తేదీలు, పనులను NoticeMitra చూపిస్తుంది.",
    stepAdd:"నోటీసు జోడించండి",stepAnalyze:"విశ్లేషించండి",stepAct:"చర్య తీసుకోండి",stayAhead:"ముందుగానే సిద్ధంగా ఉండండి",deadlineDash:"గడువు తేదీల డాష్‌బోర్డ్",deadlineHelp:"మీరు సేవ్ చేసిన నోటీసులలోని రాబోయే తేదీలు",viewAll:"అన్నీ చూడండి →",search:"నోటీసులను వెతకండి",emptyDeadlines:"ఇక్కడ చూడటానికి గడువు తేదీ ఉన్న నోటీసును సేవ్ చేయండి.",
    yourLibrary:"మీ లైబ్రరీ",libraryHelp:"మీరు సేవ్ చేసిన ప్రతి నోటీసు ఇక్కడ కనిపిస్తుంది. నోటీసును విశ్లేషించి “నా నోటీసుల్లో సేవ్ చేయండి” ఎంచుకోండి.",savedHere:"📍 మీరు సేవ్ చేసిన నోటీసులు ఇక్కడ ఉంటాయి",savedHereHelp:"సేవ్ చేసిన తర్వాత నోటీసు కార్డులు కింద కనిపిస్తాయి. మళ్లీ చూడటానికి ఎప్పుడైనా ఇక్కడికి రండి.",
    emptyLibrary:"ఇంకా నోటీసులు సేవ్ చేయలేదు. నోటీసును విశ్లేషించి “నా నోటీసుల్లో సేవ్ చేయండి” ఎంచుకోండి.",planAhead:"ముందుగానే ప్లాన్ చేయండి",calendarReminders:"క్యాలెండర్ & రిమైండర్లు",calendarHelp:"సేవ్ చేసిన నోటీసుల గడువు తేదీల కోసం క్యాలెండర్ రిమైండర్లను డౌన్‌లోడ్ చేయండి.",
    calendarWhat:".ics ఫైల్ అంటే ఏమిటి?",calendarWhatHelp:"ఇది క్యాలెండర్ ఈవెంట్ ఫైల్. డౌన్‌లోడ్ చేసి Google Calendar, Apple Calendar లేదా Outlookలో ఓపెన్ చేయండి లేదా ఇంపోర్ట్ చేయండి.",
    emptyCalendar:"గడువు తేదీలు ఉన్న సేవ్ చేసిన నోటీసులు ఇక్కడ కనిపిస్తాయి.",languageSupport:"భాషా మద్దతు",multiTitle:"బహుభాషా ఇంటర్‌ఫేస్",
    multiHelp:"డాష్‌బోర్డ్ లేబుల్స్ మరియు సూచనల కోసం English, Hindi లేదా Telugu ఎంచుకోండి. అసలు నోటీసు టెక్స్ట్ ఆటోమేటిక్‌గా అనువదించబడదు.",
    save:"నా నోటీసుల్లో సేవ్ చేయండి",google:"Google Calendar‌కు జోడించండి",download:".ics క్యాలెండర్ ఫైల్ డౌన్‌లోడ్ చేయండి",delete:"నోటీసును తొలగించండి",deadline:"గడువు తేదీ",action:"చేయాల్సిన పని",
    summary:"సారాంశం",checklist:"చర్యల జాబితా",department:"విభాగం",venue:"ప్రదేశం",eligibility:"అర్హత",nextSteps:"తదుపరి చర్యలు",
    savedSuccess:"నోటీసు విజయవంతంగా నా నోటీసుల్లో సేవ్ చేయబడింది.",duplicate:"ఈ నోటీసు ఇప్పటికే నా నోటీసుల్లో ఉంది.",downloaded:"క్యాలెండర్ రిమైండర్ డౌన్‌లోడ్ అయింది.",
    deleted:"నోటీసు నా నోటీసుల నుంచి తొలగించబడింది.",noDeadline:"గడువు తేదీ గుర్తించబడలేదు. రిమైండర్ జోడించే ముందు అసలు నోటీసును పరిశీలించండి.",noNotices:"ఇంకా నోటీసులు సేవ్ చేయలేదు.",
    searchEmpty:"సరిపోలే సేవ్ చేసిన నోటీసులు కనబడలేదు.",confirmDelete:"ఈ సేవ్ చేసిన నోటీసును తొలగించాలా?",daysLeft:"రోజులు మిగిలి ఉన్నాయి",dueToday:"ఈరోజే గడువు",overdue:"రోజులు గడువు దాటింది",
    noticeCount:"నోటీసులు",confidence:"నమ్మక స్థాయి",searchPlaceholder:"సేవ్ చేసిన నోటీసులను వెతకండి...",analyzing:"నోటీసును విశ్లేషిస్తోంది...",saving:"సేవ్ చేస్తోంది...",error:"ఏదో సమస్య వచ్చింది. మళ్లీ ప్రయత్నించండి.",
    selected:"ఎంచుకున్నది:",analysisComplete:"విశ్లేషణ పూర్తయింది",detectedLanguage:"గుర్తించిన భాష",warnings:"దయచేసి పరిశీలించండి",engine:"శోధన విధానం"
  }
};

function t(key) {
  const language = localStorage.getItem("noticemitra-language") || "en";
  return (translations[language] && translations[language][key]) || translations.en[key] || key;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function showToast(message) {
  const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
async function api(url, options={}) {
  const response = await fetch(url, {headers:{"Content-Type":"application/json",...(options.headers||{})}, ...options});
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || t("error"));
  return data;
}
function applyLanguage() {
  const language = localStorage.getItem("noticemitra-language") || "en";
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (translations[language][key]) element.textContent = translations[language][key];
  });
  $("#searchInput").placeholder = t("searchPlaceholder");
  document.querySelectorAll("[data-set-language]").forEach(button => button.classList.toggle("selected", button.dataset.setLanguage === language));
  if (currentAnalysis) renderAnalysis();
}
function applyTheme() {
  const dark = (localStorage.getItem("noticemitra-theme") || "light") === "dark";
  document.body.classList.toggle("dark", dark);
  $("#themeIcon").textContent = dark ? "☀️" : "🌙";
  $("#themeText").textContent = dark ? t("lightMode") : t("darkMode");
  $("#themeToggle").setAttribute("aria-label", dark ? t("lightMode") : t("darkMode"));
}
function updateCount() { $("#charCount").textContent = `${$("#noticeText").value.length} / 12000`; }
function setBusy(button, busy, label) {
  button.disabled = busy;
  if (busy) { button.dataset.originalText = button.innerHTML; button.textContent = label; }
  else if (button.dataset.originalText) { button.innerHTML = button.dataset.originalText; delete button.dataset.originalText; }
}
function dateLabel(dateString) {
  if (!dateString) return "—";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
}
function daysUntil(dateString) {
  const today = new Date(); today.setHours(0,0,0,0);
  return Math.ceil((new Date(`${dateString}T00:00:00`) - today) / 86400000);
}
function urgencyClass(value) { return value === "High" ? "urgent" : ""; }

async function loadSamples() {
  const data = await api("/api/samples");
  samples = data.samples;
  $("#sampleSelect").innerHTML = `<option value="">${escapeHtml(t("chooseSample"))}</option>` +
    samples.map((sample,index) => `<option value="${index}">${escapeHtml(sample.name)}</option>`).join("");
}
function loadSelectedSample() {
  const index = $("#sampleSelect").value;
  if (index === "") { showToast(t("chooseSample")); return; }
  $("#noticeText").value = samples[Number(index)].text;
  updateCount();
  $("#intakeMessage").textContent = "";
  showToast(`${t("selected")} ${samples[Number(index)].name}`);
}
async function uploadPdf(file) {
  if (!file) return;
  if (!file.name.toLowerCase().endsWith(".pdf")) { showToast("Please choose a PDF file."); return; }
  if (file.size > 10 * 1024 * 1024) { showToast("PDF must be smaller than 10 MB."); return; }
  $("#fileName").textContent = file.name;
  const form = new FormData(); form.append("file", file);
  try {
    const response = await fetch("/api/upload",{method:"POST",body:form});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || t("error"));
    $("#noticeText").value = data.text; updateCount();
    showToast(`Text extracted from ${data.filename}. Review it, then click Analyse Notice.`);
  } catch(error) { showToast(error.message); }
}
async function analyseNotice() {
  const text = $("#noticeText").value.trim();
  if (!text) { $("#intakeMessage").textContent = "Please paste a notice or load a sample first."; return; }
  const button = $("#analyzeButton"); setBusy(button,true,t("analyzing"));
  $("#intakeMessage").textContent = "";
  try {
    const data = await api("/api/analyze",{method:"POST",body:JSON.stringify({text})});
    currentAnalysis = data.analysis; currentSourceText = text;
    renderAnalysis();
    $("#emptyState").classList.add("hidden"); $("#analysisResult").classList.remove("hidden");
  } catch(error) { $("#intakeMessage").textContent = error.message; }
  finally { setBusy(button,false); }
}
function renderAnalysis() {
  if (!currentAnalysis) return;
  const a = currentAnalysis;
  const warnings = (a.warnings||[]).map(w=>`<div class="warning">⚠ ${escapeHtml(w)}</div>`).join("");
  const actionRows = (a.actions||[]).map((action,index)=>`<label class="check-row"><input type="checkbox"><span>${escapeHtml(action)}</span></label>`).join("");
  $("#analysisResult").innerHTML = `
    <div class="analysis-head"><span class="success-pill">✦ ${t("analysisComplete")}</span><span class="confidence">${t("confidence")}: ${a.confidence}%</span></div>
    <h2 class="analysis-title">${escapeHtml(a.title)}</h2>
    <div class="chips"><span class="chip">${escapeHtml(a.category)}</span><span class="chip">${escapeHtml(a.department)}</span><span class="chip ${urgencyClass(a.urgency)}">${escapeHtml(a.urgency)} urgency</span></div>
    <div class="highlight-row"><div class="highlight"><small>${t("deadline")}</small><b>${a.deadline ? dateLabel(a.deadline) : "Not detected"}</b></div><div class="highlight"><small>${t("action")}</small><b>${escapeHtml(a.required_action)}</b></div></div>
    <div class="summary-box"><b>▤ ${t("summary")}</b><p>${escapeHtml(a.summary)}</p></div>
    <div class="checklist-title">☑ ${t("checklist")}</div><div class="checklist">${actionRows}</div>
    ${warnings}
    <div class="result-actions"><strong>✦ ${t("nextSteps")}</strong><p>Choose what you want to do with this analysed notice.</p>
      <div class="action-buttons">
        <button class="button save-button" id="saveNoticeButton">♡ ${t("save")}</button>
        <button class="button calendar-button" id="googleCalendarButton" ${!a.deadline?"disabled":""}>▣ ${t("google")}</button>
        <button class="button download-button" id="downloadCalendarButton" ${!a.deadline?"disabled":""}>↓ ${t("download")}</button>
      </div>
      <div class="save-status" id="saveStatus" aria-live="polite">${!a.deadline?t("noDeadline"):""}</div>
    </div>`;
  $("#saveNoticeButton").addEventListener("click",saveCurrentNotice);
  $("#googleCalendarButton").addEventListener("click",addGoogleCalendar);
  $("#downloadCalendarButton").addEventListener("click",downloadCurrentCalendar);
}
async function saveCurrentNotice() {
  if (!currentAnalysis) return;
  const button=$("#saveNoticeButton"); if(button) setBusy(button,true,t("saving"));
  try {
    const data=await api("/api/notices",{method:"POST",body:JSON.stringify({analysis:currentAnalysis,source_text:currentSourceText})});
    $("#saveStatus").textContent=data.message;
    showToast(data.created?t("savedSuccess"):t("duplicate"));
    await refreshDashboard();
  } catch(error) { $("#saveStatus").textContent=error.message; }
  finally { if(button) setBusy(button,false); }
}
function addGoogleCalendar() {
  if (!currentAnalysis?.deadline) return;
  const a=currentAnalysis, start=a.deadline.replaceAll("-","");
  const endDate=new Date(`${a.deadline}T00:00:00`); endDate.setDate(endDate.getDate()+1);
  const end=endDate.toISOString().slice(0,10).replaceAll("-","");
  const url=new URL("https://calendar.google.com/calendar/render");
  url.searchParams.set("action","TEMPLATE"); url.searchParams.set("text",a.title);
  url.searchParams.set("dates",`${start}/${end}`); url.searchParams.set("details",a.required_action || a.summary);
  window.open(url.toString(),"_blank","noopener");
}
function downloadCurrentCalendar() {
  if (!currentAnalysis?.deadline) return;
  const a=currentAnalysis, start=a.deadline.replaceAll("-","");
  const endDate=new Date(`${a.deadline}T00:00:00`); endDate.setDate(endDate.getDate()+1);
  const end=endDate.toISOString().slice(0,10).replaceAll("-","");
  const escape=(v)=>String(v||"").replace(/\\/g,"\\\\").replace(/,/g,"\\,").replace(/;/g,"\\;").replace(/\n/g,"\\n");
  const content=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//NoticeMitra//Campus Notice//EN","BEGIN:VEVENT",`UID:noticemitra-${Date.now()}@noticemitra`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"")}`,`DTSTART;VALUE=DATE:${start}`,`DTEND;VALUE=DATE:${end}`,`SUMMARY:${escape(a.title)}`,`DESCRIPTION:${escape(a.required_action)}`,"END:VEVENT","END:VCALENDAR",""].join("\r\n");
  const blob=new Blob([content],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");anchor.href=url;anchor.download="noticemitra-reminder.ics";document.body.appendChild(anchor);anchor.click();anchor.remove();URL.revokeObjectURL(url);
  showToast(t("downloaded"));
}
function renderDeadlineCards(notices) {
  const dated=notices.filter(n=>n.deadline);
  if(!dated.length){$("#deadlineCards").innerHTML=`<div class="empty-card">${t("emptyDeadlines")}</div>`;return;}
  $("#deadlineCards").innerHTML=dated.slice(0,6).map(n=>{
    const days=daysUntil(n.deadline), timing=days<0?`${Math.abs(days)} ${t("overdue")}`:days===0?t("dueToday"):`${days} ${t("daysLeft")}`;
    return `<article class="deadline-card"><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.category||"Notice")} · ${escapeHtml(n.department||"")}</p><div class="deadline-meta"><b>${dateLabel(n.deadline)}</b><span>${timing}</span></div></article>`;
  }).join("");
}
function renderNoticeLibrary(notices) {
  $("#noticeCount").textContent=`${notices.length} ${t("noticeCount")}`;
  if(!notices.length){$("#noticeLibrary").innerHTML=`<div class="empty-card">${t("emptyLibrary")}</div>`;return;}
  $("#noticeLibrary").innerHTML=notices.map(n=>`
    <article class="notice-card"><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.category||"Notice")} · ${escapeHtml(n.department||"")}</p>
    <p>${escapeHtml(n.summary||"")}</p><div class="deadline-meta"><span>${n.deadline?dateLabel(n.deadline):"No deadline"}</span><span>${escapeHtml(n.urgency||"")}</span></div>
    <div class="notice-actions">${n.deadline?`<a class="button calendar-button" href="/api/notices/${n.id}/calendar">↓ ${t("download")}</a>`:""}
    <button class="button light delete-notice" data-id="${n.id}">✕ ${t("delete")}</button></div></article>`).join("");
  document.querySelectorAll(".delete-notice").forEach(button=>button.addEventListener("click",()=>deleteSavedNotice(button.dataset.id)));
}
function renderCalendar(notices) {
  const dated=notices.filter(n=>n.deadline);
  if(!dated.length){$("#calendarList").innerHTML=`<div class="empty-card">${t("emptyCalendar")}</div>`;return;}
  $("#calendarList").innerHTML=dated.map(n=>`<article class="notice-card"><h3>${escapeHtml(n.title)}</h3><p>${dateLabel(n.deadline)} · ${escapeHtml(n.category||"Notice")}</p><div class="notice-actions"><a class="button download-button" href="/api/notices/${n.id}/calendar">↓ Download .ics Calendar File</a></div></article>`).join("");
}
async function deleteSavedNotice(id) {
  if(!confirm(t("confirmDelete")))return;
  try{await api(`/api/notices/${id}`,{method:"DELETE"});showToast(t("deleted"));await refreshDashboard();}
  catch(error){showToast(error.message);}
}
async function refreshDashboard() {
  try{
    const data=await api("/api/notices"),notices=data.notices;
    $("#statSaved").textContent=notices.length;
    $("#statUrgent").textContent=notices.filter(n=>n.urgency==="High").length;
    $("#statDated").textContent=notices.filter(n=>n.deadline).length;
    renderDeadlineCards(notices);renderNoticeLibrary(notices);renderCalendar(notices);
  }catch(error){showToast(error.message);}
}
async function runSearch() {
  const query=$("#searchInput").value.trim();
  if(!query){await refreshDashboard();$("#searchMessage").textContent="";return;}
  try{
    const data=await api(`/api/search?q=${encodeURIComponent(query)}`);
    $("#searchMessage").textContent=`${t("engine")}: ${data.engine}`;
    if(!data.results.length){$("#deadlineCards").innerHTML=`<div class="empty-card">${t("searchEmpty")}</div>`;return;}
    $("#deadlineCards").innerHTML=data.results.map(n=>`<article class="deadline-card"><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.category||"Notice")} · ${escapeHtml(n.summary||"")}</p><div class="deadline-meta"><b>${n.deadline?dateLabel(n.deadline):"No deadline"}</b></div></article>`).join("");
  }catch(error){$("#searchMessage").textContent=error.message;}
}
function setLanguage(language) {
  localStorage.setItem("noticemitra-language",language);
  $("#languageSelect").value=language;
  applyLanguage();
  if(currentAnalysis)renderAnalysis();
  showToast(language==="hi"?"भाषा हिंदी में बदल दी गई है।":language==="te"?"భాష తెలుగులోకి మార్చబడింది.":"Interface language set to English.");
}
function setupEvents() {
  $("#mobileMenu").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
  document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{
    document.querySelectorAll(".nav-link").forEach(item=>item.classList.remove("active"));
    link.classList.add("active");$("#mainNav").classList.remove("open");
  }));
  $("#languageSelect").addEventListener("change",event=>setLanguage(event.target.value));
  document.querySelectorAll("[data-set-language]").forEach(button=>button.addEventListener("click",()=>setLanguage(button.dataset.setLanguage)));
  $("#themeToggle").addEventListener("click",()=>{
    const next=document.body.classList.contains("dark")?"light":"dark";
    localStorage.setItem("noticemitra-theme",next);applyTheme();
  });
  $("#loadSample").addEventListener("click",loadSelectedSample);
  $("#noticeText").addEventListener("input",updateCount);
  $("#analyzeButton").addEventListener("click",analyseNotice);
  $("#pdfInput").addEventListener("change",event=>uploadPdf(event.target.files[0]));
  $("#uploadZone").addEventListener("dragover",event=>{event.preventDefault();$("#uploadZone").classList.add("dragover");});
  $("#uploadZone").addEventListener("dragleave",()=>$("#uploadZone").classList.remove("dragover"));
  $("#uploadZone").addEventListener("drop",event=>{event.preventDefault();$("#uploadZone").classList.remove("dragover");uploadPdf(event.dataTransfer.files[0]);});
  $("#searchButton").addEventListener("click",runSearch);
  $("#searchInput").addEventListener("keydown",event=>{if(event.key==="Enter")runSearch();});
}
document.addEventListener("DOMContentLoaded",async()=>{
  setupEvents();applyTheme();applyLanguage();updateCount();
  try{await loadSamples();}catch(error){showToast(error.message);}
  await refreshDashboard();
});
