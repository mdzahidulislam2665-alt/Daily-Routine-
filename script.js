
/* =================================
   PERSONAL LIFE MANAGER
   Main JavaScript File
================================= */

const $ = id => document.getElementById(id);

// STORAGE
const STORAGE = {
  subjects: "plm_subjects",
  goals: "plm_goals",
  history: "plm_history"
};

function loadData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// DEFAULT SUBJECTS
let subjects = loadData(STORAGE.subjects, [
  { id: 1, name: "Bangla 1st Paper", time: "08:00 AM", done: false },
  { id: 2, name: "English 1st Paper", time: "09:00 AM", done: false },
  { id: 3, name: "Mathematics", time: "10:00 AM", done: false },
  { id: 4, name: "Physics", time: "11:00 AM", done: false },
  { id: 5, name: "Chemistry", time: "12:00 PM", done: false },
  { id: 6, name: "Biology", time: "02:00 PM", done: false },
  { id: 7, name: "Higher Mathematics", time: "03:00 PM", done: false },
  { id: 8, name: "Arabic 1st Paper", time: "04:00 PM", done: false }
]);

let goals = loadData(STORAGE.goals, []);
let history = loadData(STORAGE.history, []);

let currentDay = new Date().toLocaleDateString("en-CA");

// DAILY RESET
function resetDailyTasks() {
  const savedDay = localStorage.getItem("plm_current_day");

  if (savedDay !== currentDay) {
    const completed = subjects.filter(s => s.done);

    if (completed.length) {
      history.unshift({
        date: savedDay || currentDay,
        completed: completed.map(s => s.name),
        count: completed.length
      });
    }

    subjects = subjects.map(s => ({
      ...s,
      done: false
    }));

    localStorage.setItem("plm_current_day", currentDay);
    saveData(STORAGE.subjects, subjects);
    saveData(STORAGE.history, history);
  }
}

resetDailyTasks();

// LIVE CLOCK
function updateClock() {
  const now = new Date();

  $("liveClock").textContent = now.toLocaleTimeString("en-US", {
    hour12: true
  });

  const date = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  $("liveDate").textContent = date;
  $("currentDate").textContent = date;
}

updateClock();
setInterval(updateClock, 1000);

// EXAM COUNTDOWN
const examDate = new Date("2027-03-14T00:00:00");

function updateExam() {
  const now = new Date();
  const diff = examDate - now;
  const days = Math.max(0, Math.ceil(diff / 86400000));

  let examBox = $("examCountdown");

  if (!examBox) {
    examBox = document.createElement("section");
    examBox.id = "examCountdown";
    examBox.className = "clock-card";

    const clock = $("liveClock").parentElement;
    clock.insertAdjacentElement("afterend", examBox);
  }

  if (diff > 0) {
    examBox.innerHTML = `
      <p>YOUR EXAM COUNTDOWN</p>
      <h2>${days} DAYS</h2>
      <p>Dakhil Examination • 14 March 2027</p>
    `;
  } else {
    examBox.innerHTML = `
      <p>YOUR EXAM</p>
      <h2>EXAM DAY</h2>
      <p>14 March 2027</p>
    `;
  }
}

updateExam();

// SUBJECT RENDER
function renderSubjects() {
  const list = $("subjectList");
  list.innerHTML = "";

  subjects.forEach(subject => {
    const card = document.createElement("div");
    card.className = "subject-card";

    const top = document.createElement("div");
    top.className = "subject-top";

    const info = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = subject.name;

    const time = document.createElement("p");
    time.textContent = "Study time: " + (subject.time || "Not set");

    info.append(title, time);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = subject.done;
    checkbox.setAttribute("aria-label", "Mark " + subject.name + " completed");

    checkbox.addEventListener("change", () => {
      subject.done = checkbox.checked;
      saveData(STORAGE.subjects, subjects);
      renderSubjects();
      updateDashboard();
    });

    top.append(info, checkbox);

    const progress = document.createElement("div");
    progress.className = "progress-track";

    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = subject.done ? "100%" : "0%";

    progress.append(fill);

    const actions = document.createElement("div");
    actions.className = "subject-actions";

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => editSubject(subject.id);

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = () => deleteSubject(subject.id);

    actions.append(edit, remove);

    card.append(top, progress, actions);
    list.append(card);
  });

  updateDashboard();
}

// ADD SUBJECT
$("addSubjectBtn").addEventListener("click", addSubject);

function addSubject() {
  const name = prompt("Enter subject name:");

  if (!name || !name.trim()) return;

  const time = prompt("Enter study time:", "08:00 AM");

  subjects.push({
    id: Date.now(),
    name: name.trim(),
    time: time || "Not set",
    done: false
  });

  saveData(STORAGE.subjects, subjects);
  renderSubjects();
}

// EDIT SUBJECT
function editSubject(id) {
  const subject = subjects.find(s => s.id === id);
  if (!subject) return;

  const name = prompt("Edit subject name:", subject.name);
  if (name === null || !name.trim()) return;

  const time = prompt("Edit study time:", subject.time);
  if (time === null) return;

  subject.name = name.trim();
  subject.time = time;

  saveData(STORAGE.subjects, subjects);
  renderSubjects();
}

// DELETE SUBJECT
function deleteSubject(id) {
  const subject = subjects.find(s => s.id === id);
  if (!subject) return;

  if (!confirm("Delete " + subject.name + "?")) return;

  subjects = subjects.filter(s => s.id !== id);

  saveData(STORAGE.subjects, subjects);
  renderSubjects();
}

// DASHBOARD
function updateDashboard() {
  const total = subjects.length;
  const done = subjects.filter(s => s.done).length;
  const remaining = total - done;

  const percentage = total
    ? Math.round(done / total * 100)
    : 0;

  $("studyCount").textContent = total;
  $("doneCount").textContent = done;
  $("remainingCount").textContent = remaining;
  $("goalCount").textContent = percentage + "%";
}

// DAILY GOALS
$("addGoalBtn").addEventListener("click", addGoal);

function addGoal() {
  const input = $("goalInput");
  const value = input.value.trim();

  if (!value) {
    alert("Please enter a goal!");
    return;
  }

  goals.push({
    id: Date.now(),
    text: value,
    done: false
  });

  saveData(STORAGE.goals, goals);

  input.value = "";
  renderGoals();
}

function renderGoals() {
  const list = $("goalList");
  list.innerHTML = "";

  goals.forEach(goal => {
    const item = document.createElement("div");
    item.className = "goal-item";

    const label = document.createElement("label");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = goal.done;

    checkbox.addEventListener("change", () => {
      goal.done = checkbox.checked;
      saveData(STORAGE.goals, goals);
      renderGoals();
    });

    const text = document.createElement("span");
    text.textContent = " " + goal.text;

    if (goal.done) {
      text.style.textDecoration = "line-through";
    }

    label.append(checkbox, text);

    const remove = document.createElement("button");
    remove.textContent = "✕";
    remove.style.color = "#ff7373";
    remove.style.background = "transparent";

    remove.onclick = () => {
      goals = goals.filter(g => g.id !== goal.id);
      saveData(STORAGE.goals, goals);
      renderGoals();
    };

    item.append(label, remove);
    list.append(item);
  });
}

// STUDY HISTORY
function renderHistory() {
  const list = $("historyList");
  list.innerHTML = "";

  if (!history.length) {
    list.textContent = "No history available yet.";
    return;
  }

  history.slice(0, 30).forEach(record => {
    const item = document.createElement("div");
    item.style.padding = "12px";
    item.style.borderBottom = "1px solid rgba(255,255,255,.08)";

    const title = document.createElement("strong");
    title.textContent = record.date;

    const count = document.createElement("p");
    count.textContent = "Completed: " + record.count + " subjects";

    item.append(title, count);
    list.append(item);
  });
}

// SAVE CURRENT DAY HISTORY
function saveTodayHistory() {
  const completed = subjects.filter(s => s.done);

  if (!completed.length) return;

  history.unshift({
    date: currentDay,
    completed: completed.map(s => s.name),
    count: completed.length
  });

  saveData(STORAGE.history, history);
}

// INITIALIZE
renderSubjects();
renderGoals();
renderHistory();

console.log("Personal Life Manager initialized successfully!");
