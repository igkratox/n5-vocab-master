import { LESSONS, ALL_WORDS } from "./data/index.js";
import { checkAnswer } from "./matcher.js";

const STORAGE_KEY = "n5_vocab_master_v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return {
    dark: false,
    starOverrides: {}, // { [wordId]: boolean }
    weakWordIds: [],
    testsTaken: 0,
    totalQuestions: 0,
    totalCorrect: 0
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const state = loadState();

function isWordImportant(word) {
  if (Object.prototype.hasOwnProperty.call(state.starOverrides, word.id)) {
    return state.starOverrides[word.id];
  }
  return Boolean(word.important);
}

function toggleWordImportant(wordId, defaultVal) {
  const current = Object.prototype.hasOwnProperty.call(state.starOverrides, wordId)
    ? state.starOverrides[wordId]
    : Boolean(defaultVal);
  state.starOverrides[wordId] = !current;
  saveState();
}

function speakJapanese(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const clean = text.replace(/[「」～〜―~]/g, " ").trim();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = "ja-JP";
  utter.rate = 0.9;
  window.speechSynthesis.speak(utter);
}

// Theme
const themeToggle = document.getElementById("themeToggle");
if (state.dark) document.body.classList.add("dark");
themeToggle.textContent = state.dark ? "☀️" : "🌙";
themeToggle.addEventListener("click", () => {
  state.dark = !state.dark;
  document.body.classList.toggle("dark", state.dark);
  themeToggle.textContent = state.dark ? "☀️" : "🌙";
  saveState();
});

// Tabs
const tabBtns = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");
function switchTab(tabName) {
  tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  tabPanels.forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
  if (tabName === "important") renderImportant();
  if (tabName === "progress") renderProgress();
  if (tabName === "test") updatePoolInfo();
}
tabBtns.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));

// Populate Lesson Selects
const studyLessonSelect = document.getElementById("studyLessonSelect");
const importantLessonSelect = document.getElementById("importantLessonSelect");

function populateLessonSelects() {
  const allOpt = `<option value="all">সব Lesson (Lesson 1–25)</option>`;
  const opts = LESSONS.map(
    (l) => `<option value="${l.lesson}">${l.title} (${l.words.length})</option>`
  ).join("");
  studyLessonSelect.innerHTML = opts + allOpt;
  importantLessonSelect.innerHTML = allOpt + opts;
}
populateLessonSelects();

// Render Vocab Card
function createVocabCard(word, { hideBn = false, hideJp = false, showRomaji = true } = {}) {
  const imp = isWordImportant(word);
  const card = document.createElement("div");
  card.className = `vocab-card ${imp ? "is-important" : ""}`;
  card.innerHTML = `
    <div class="vocab-card-top">
      <div>
        <div class="lesson-tag">Lesson ${word.lesson}</div>
        <div class="vocab-jp">${hideJp ? "••••••" : word.jp}</div>
        ${showRomaji && !hideJp ? `<div class="vocab-romaji">${word.romaji}</div>` : ""}
      </div>
      <div class="vocab-actions">
        <button class="icon-btn speak-btn" title="উচ্চারণ শুনুন">🔊</button>
        <button class="icon-btn star-btn ${imp ? "starred" : ""}" title="Important টগল করুন">${imp ? "★" : "☆"}</button>
      </div>
    </div>
    <div class="vocab-bn">${hideBn ? "••••••••" : word.bn}</div>
    ${word.note ? `<div class="vocab-note">💡 ${word.note}</div>` : ""}
  `;
  card.querySelector(".speak-btn").addEventListener("click", () => speakJapanese(word.jp));
  card.querySelector(".star-btn").addEventListener("click", () => {
    toggleWordImportant(word.id, word.important);
    renderStudy();
    renderImportant();
  });
  return card;
}

// STUDY TAB
const studySearch = document.getElementById("studySearch");
const hideMeaningToggle = document.getElementById("hideMeaningToggle");
const hideJpToggle = document.getElementById("hideJpToggle");
const showRomajiToggle = document.getElementById("showRomajiToggle");
const studyList = document.getElementById("studyList");
const studyStats = document.getElementById("studyStats");

function renderStudy() {
  const val = studyLessonSelect.value;
  const q = studySearch.value.trim().toLowerCase();
  let words = val === "all"
    ? ALL_WORDS
    : (LESSONS.find((l) => l.lesson === Number(val))?.words || []);

  if (q) {
    words = words.filter(
      (w) =>
        w.jp.toLowerCase().includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.bn.toLowerCase().includes(q) ||
        (w.en || []).some((e) => e.toLowerCase().includes(q))
    );
  }

  const impCount = words.filter(isWordImportant).length;
  studyStats.innerHTML = `<span>মোট শব্দ: <strong>${words.length}</strong></span><span>⭐ Important: <strong>${impCount}</strong></span>`;
  studyList.innerHTML = "";
  const frag = document.createDocumentFragment();
  words.forEach((w) =>
    frag.appendChild(
      createVocabCard(w, {
        hideBn: hideMeaningToggle.checked,
        hideJp: hideJpToggle.checked,
        showRomaji: showRomajiToggle.checked
      })
    )
  );
  studyList.appendChild(frag);
}

[studyLessonSelect, studySearch, hideMeaningToggle, hideJpToggle, showRomajiToggle].forEach((el) =>
  el.addEventListener("input", renderStudy)
);

document.getElementById("quickTestLessonBtn").addEventListener("click", () => {
  const val = studyLessonSelect.value;
  selectedLessons.clear();
  if (val === "all") {
    LESSONS.forEach((l) => selectedLessons.add(l.lesson));
  } else {
    selectedLessons.add(Number(val));
  }
  renderLessonPicker();
  document.querySelector('input[name="testScope"][value="all"]').checked = true;
  switchTab("test");
});

// IMPORTANT TAB
const importantList = document.getElementById("importantList");
const importantStats = document.getElementById("importantStats");

function renderImportant() {
  const val = importantLessonSelect.value;
  let words = val === "all"
    ? ALL_WORDS
    : (LESSONS.find((l) => l.lesson === Number(val))?.words || []);
  words = words.filter(isWordImportant);

  importantStats.innerHTML = `<span>⭐ না পড়লেই নয় এমন শব্দ: <strong>${words.length}</strong>টি</span>`;
  importantList.innerHTML = "";
  const frag = document.createDocumentFragment();
  words.forEach((w) => frag.appendChild(createVocabCard(w, { showRomaji: true })));
  importantList.appendChild(frag);
}

importantLessonSelect.addEventListener("change", renderImportant);

document.getElementById("startAllImportantExamBtn").addEventListener("click", () => {
  selectedLessons.clear();
  LESSONS.forEach((l) => selectedLessons.add(l.lesson));
  renderLessonPicker();
  document.querySelector('input[name="testScope"][value="important"]').checked = true;
  switchTab("test");
});

document.getElementById("examThisImportantLessonBtn").addEventListener("click", () => {
  const val = importantLessonSelect.value;
  selectedLessons.clear();
  if (val === "all") {
    LESSONS.forEach((l) => selectedLessons.add(l.lesson));
  } else {
    selectedLessons.add(Number(val));
  }
  renderLessonPicker();
  document.querySelector('input[name="testScope"][value="important"]').checked = true;
  switchTab("test");
});

// TEST SETUP & ENGINE
const selectedLessons = new Set([1]);
const lessonPickerGrid = document.getElementById("lessonPickerGrid");
const selectedPoolInfo = document.getElementById("selectedPoolInfo");

function renderLessonPicker() {
  lessonPickerGrid.innerHTML = "";
  LESSONS.forEach((l) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `lesson-pill ${selectedLessons.has(l.lesson) ? "selected" : ""}`;
    btn.textContent = `Lesson ${l.lesson}`;
    btn.addEventListener("click", () => {
      if (selectedLessons.has(l.lesson)) selectedLessons.delete(l.lesson);
      else selectedLessons.add(l.lesson);
      renderLessonPicker();
      updatePoolInfo();
    });
    lessonPickerGrid.appendChild(btn);
  });
  updatePoolInfo();
}

function getSelectedPool() {
  const scope = document.querySelector('input[name="testScope"]:checked').value;
  let pool = ALL_WORDS.filter((w) => selectedLessons.has(w.lesson));
  if (scope === "important") pool = pool.filter(isWordImportant);
  return pool;
}

function updatePoolInfo() {
  const pool = getSelectedPool();
  const count = selectedLessons.size;
  selectedPoolInfo.textContent =
    count === 0
      ? "অন্তত ১টি Lesson সিলেক্ট করুন"
      : `সিলেক্টেড: ${count}টি Lesson • মোট ${pool.length}টি শব্দ পাওয়া গেছে`;
}

document.querySelectorAll('input[name="testScope"]').forEach((r) =>
  r.addEventListener("change", updatePoolInfo)
);

document.getElementById("selectAllLessonsBtn").addEventListener("click", () => {
  LESSONS.forEach((l) => selectedLessons.add(l.lesson));
  renderLessonPicker();
});

document.getElementById("clearLessonsBtn").addEventListener("click", () => {
  selectedLessons.clear();
  renderLessonPicker();
});

// Active Test State
let testSession = null;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startTestWithWords(wordPool) {
  if (wordPool.length === 0) {
    alert("দয়া করে অন্তত ১টি Lesson এবং পর্যাপ্ত শব্দ সিলেক্ট করুন।");
    return;
  }
  const directionOpt = document.querySelector('input[name="testDirection"]:checked').value;
  const mode = document.querySelector('input[name="testMode"]:checked').value;
  const countOpt = document.querySelector('input[name="testCount"]:checked').value;

  const shuffled = shuffle(wordPool);
  const limit = countOpt === "all" ? shuffled.length : Math.min(Number(countOpt), shuffled.length);
  const questions = shuffled.slice(0, limit).map((word) => {
    const dir =
      directionOpt === "mixed"
        ? Math.random() < 0.5
          ? "jp-to-bn"
          : "bn-to-jp"
        : directionOpt;
    return { word, dir, userAnswer: "", correct: false, feedback: "" };
  });

  testSession = { questions, mode, idx: 0, score: 0 };
  document.getElementById("testSetupView").classList.add("hidden");
  document.getElementById("testResultView").classList.add("hidden");
  document.getElementById("testActiveView").classList.remove("hidden");
  renderCurrentQuestion();
}

document.getElementById("startTestBtn").addEventListener("click", () => {
  startTestWithWords(getSelectedPool());
});

const qPromptText = document.getElementById("qPromptText");
const qAudioBtn = document.getElementById("qAudioBtn");
const qSubHint = document.getElementById("qSubHint");
const typingForm = document.getElementById("typingForm");
const answerInput = document.getElementById("answerInput");
const mcqOptions = document.getElementById("mcqOptions");
const qFeedback = document.getElementById("qFeedback");
const qNextWrap = document.getElementById("qNextWrap");

function renderCurrentQuestion() {
  const { questions, mode, idx, score } = testSession;
  const q = questions[idx];
  const total = questions.length;

  document.getElementById("testProgressText").textContent = `প্রশ্ন ${idx + 1} / ${total}`;
  document.getElementById("testScoreLive").textContent = `সঠিক: ${score}`;
  document.getElementById("testProgressBar").style.width = `${(idx / total) * 100}%`;

  document.getElementById("qLessonBadge").textContent = `Lesson ${q.word.lesson}`;
  document.getElementById("qDirBadge").textContent =
    q.dir === "jp-to-bn" ? "জাপানি → বাংলা" : "বাংলা → জাপানি";
  document.getElementById("qImpBadge").classList.toggle("hidden", !isWordImportant(q.word));

  qFeedback.classList.add("hidden");
  qNextWrap.classList.add("hidden");

  if (q.dir === "jp-to-bn") {
    qPromptText.textContent = q.word.jp;
    qAudioBtn.classList.remove("hidden");
    qAudioBtn.onclick = () => speakJapanese(q.word.jp);
    qSubHint.textContent = `Romaji: ${q.word.romaji}`;
  } else {
    qPromptText.textContent = q.word.bn;
    qAudioBtn.classList.add("hidden");
    qSubHint.textContent = q.word.note ? `ইঙ্গিত: ${q.word.note}` : "জাপানি শব্দটি লিখুন (Romaji বা Kana)";
  }

  if (mode === "typing") {
    typingForm.classList.remove("hidden");
    mcqOptions.classList.add("hidden");
    answerInput.value = "";
    answerInput.disabled = false;
    document.getElementById("submitAnswerBtn").disabled = false;
    document.getElementById("skipQuestionBtn").disabled = false;
    setTimeout(() => answerInput.focus(), 50);
  } else {
    typingForm.classList.add("hidden");
    mcqOptions.classList.remove("hidden");
    renderMcqOptions(q);
  }
}

function renderMcqOptions(q) {
  const distractors = shuffle(ALL_WORDS.filter((w) => w.id !== q.word.id)).slice(0, 3);
  const options = shuffle([q.word, ...distractors]);
  mcqOptions.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mcq-btn";
    btn.textContent = q.dir === "jp-to-bn" ? opt.bn : `${opt.jp} (${opt.romaji})`;
    btn.addEventListener("click", () => {
      const isRight = opt.id === q.word.id;
      mcqOptions.querySelectorAll(".mcq-btn").forEach((b, i) => {
        b.disabled = true;
        if (options[i].id === q.word.id) b.classList.add("correct");
      });
      if (!isRight) btn.classList.add("wrong");
      recordQuestionResult(
        q,
        btn.textContent,
        isRight,
        isRight ? "সঠিক উত্তর!" : `সঠিক উত্তর: ${q.dir === "jp-to-bn" ? q.word.bn : `${q.word.jp} (${q.word.romaji})`}`
      );
    });
    mcqOptions.appendChild(btn);
  });
}

function recordQuestionResult(q, userAnswer, isCorrect, feedback) {
  q.userAnswer = userAnswer;
  q.correct = isCorrect;
  q.feedback = feedback;
  if (isCorrect) {
    testSession.score++;
    state.weakWordIds = state.weakWordIds.filter((id) => id !== q.word.id);
  } else if (!state.weakWordIds.includes(q.word.id)) {
    state.weakWordIds.push(q.word.id);
  }

  document.getElementById("testScoreLive").textContent = `সঠিক: ${testSession.score}`;
  qFeedback.textContent = isCorrect ? `✅ ${feedback}` : `❌ ${feedback}`;
  qFeedback.className = `feedback-box ${isCorrect ? "correct" : "wrong"}`;
  qFeedback.classList.remove("hidden");
  qNextWrap.classList.remove("hidden");
}

typingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = testSession.questions[testSession.idx];
  const ans = answerInput.value.trim();
  const res = checkAnswer(ans, q.word, q.dir);
  answerInput.disabled = true;
  document.getElementById("submitAnswerBtn").disabled = true;
  document.getElementById("skipQuestionBtn").disabled = true;
  recordQuestionResult(q, ans || "(খালি)", res.correct, res.feedback);
});

document.getElementById("skipQuestionBtn").addEventListener("click", () => {
  const q = testSession.questions[testSession.idx];
  answerInput.disabled = true;
  document.getElementById("submitAnswerBtn").disabled = true;
  document.getElementById("skipQuestionBtn").disabled = true;
  const correctStr = q.dir === "jp-to-bn" ? q.word.bn : `${q.word.jp} (${q.word.romaji})`;
  recordQuestionResult(q, "(Skip)", false, `সঠিক উত্তর: ${correctStr}`);
});

document.getElementById("nextQuestionBtn").addEventListener("click", () => {
  testSession.idx++;
  if (testSession.idx >= testSession.questions.length) {
    finishTest();
  } else {
    renderCurrentQuestion();
  }
});

document.getElementById("quitTestBtn").addEventListener("click", () => {
  document.getElementById("testActiveView").classList.add("hidden");
  document.getElementById("testSetupView").classList.remove("hidden");
});

function finishTest() {
  state.testsTaken++;
  state.totalQuestions += testSession.questions.length;
  state.totalCorrect += testSession.score;
  saveState();

  document.getElementById("testActiveView").classList.add("hidden");
  document.getElementById("testResultView").classList.remove("hidden");
  renderResults();
}

function renderResults() {
  const { questions } = testSession;
  const score = questions.filter((q) => q.correct).length;
  const total = questions.length;
  const pct = Math.round((score / total) * 100);

  document.getElementById("resultEmoji").textContent = pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪";
  document.getElementById("resultScoreText").textContent = `${score} / ${total} (${pct}%)`;
  document.getElementById("resultSubtext").textContent =
    pct >= 80 ? "দারুণ হয়েছে! আপনার প্রস্তুতি খুব ভালো।" : "আরও একটু অনুশীলন করলে আরও ভালো হবে!";

  const wrongQs = questions.filter((q) => !q.correct);
  const retryBtn = document.getElementById("retryWrongBtn");
  retryBtn.classList.toggle("hidden", wrongQs.length === 0);
  retryBtn.onclick = () => startTestWithWords(wrongQs.map((q) => q.word));

  const reviewList = document.getElementById("resultReviewList");
  reviewList.innerHTML = "";
  questions.forEach((q, i) => {
    const item = document.createElement("div");
    item.className = `review-item ${q.correct ? "ok" : "bad"}`;
    item.innerHTML = `
      <div>
        <div class="lesson-tag">প্রশ্ন ${i + 1} • Lesson ${q.word.lesson}</div>
        <div><strong>${q.word.jp}</strong> (${q.word.romaji}) — ${q.word.bn}</div>
        <div class="muted">আপনার উত্তর: ${q.userAnswer}</div>
      </div>
      <div>
        ${
          q.correct
            ? `<span style="color:var(--success);font-weight:700;">✅ সঠিক</span>`
            : `<button class="btn btn-ghost btn-sm override-btn">অর্থ ঠিক ছিল (Override)</button>`
        }
      </div>
    `;
    const ovBtn = item.querySelector(".override-btn");
    if (ovBtn) {
      ovBtn.addEventListener("click", () => {
        q.correct = true;
        state.totalCorrect++;
        state.weakWordIds = state.weakWordIds.filter((id) => id !== q.word.id);
        saveState();
        renderResults();
      });
    }
    reviewList.appendChild(item);
  });
}

document.getElementById("newTestBtn").addEventListener("click", () => {
  document.getElementById("testResultView").classList.add("hidden");
  document.getElementById("testSetupView").classList.remove("hidden");
});

// PROGRESS TAB
function renderProgress() {
  const accuracy = state.totalQuestions
    ? Math.round((state.totalCorrect / state.totalQuestions) * 100)
    : 0;
  const totalImportant = ALL_WORDS.filter(isWordImportant).length;

  document.getElementById("progressSummary").innerHTML = `
    <div class="stat-card"><div class="stat-val">${ALL_WORDS.length}</div><div class="stat-lbl">মোট N5 শব্দ</div></div>
    <div class="stat-card"><div class="stat-val">${totalImportant}</div><div class="stat-lbl">⭐ Important শব্দ</div></div>
    <div class="stat-card"><div class="stat-val">${state.testsTaken}</div><div class="stat-lbl">মোট পরীক্ষা</div></div>
    <div class="stat-card"><div class="stat-val">${accuracy}%</div><div class="stat-lbl">গড় সঠিকতা</div></div>
  `;

  const weakWords = ALL_WORDS.filter((w) => state.weakWordIds.includes(w.id));
  const practiceWeakBtn = document.getElementById("practiceWeakBtn");
  practiceWeakBtn.classList.toggle("hidden", weakWords.length === 0);
  practiceWeakBtn.onclick = () => {
    switchTab("test");
    startTestWithWords(weakWords);
  };

  const weakList = document.getElementById("weakWordsList");
  weakList.innerHTML = weakWords.length
    ? ""
    : `<p class="muted">এখনো কোনো ভুল শব্দ জমা হয়নি। পরীক্ষা দিলে ভুল হওয়া শব্দগুলো এখানে দেখাবে!</p>`;
  weakWords.forEach((w) => weakList.appendChild(createVocabCard(w)));
}

document.getElementById("resetProgressBtn").addEventListener("click", () => {
  if (!confirm("সব প্রগ্রেস ও দুর্বল শব্দের তালিকা মুছে ফেলবেন?")) return;
  state.weakWordIds = [];
  state.testsTaken = 0;
  state.totalQuestions = 0;
  state.totalCorrect = 0;
  saveState();
  renderProgress();
});

// Initial Render
renderStudy();
renderLessonPicker();
