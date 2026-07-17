const STORAGE_KEY = "timesheet-system.records";

const form = document.querySelector("#timesheet-form");
const dateInput = document.querySelector("#date");
const projectInput = document.querySelector("#project");
const descriptionInput = document.querySelector("#description");
const hoursInput = document.querySelector("#hours");
const recordList = document.querySelector("#record-list");
const emptyState = document.querySelector("#empty-state");
const weeklyTotal = document.querySelector("#weekly-total");
const clearRecordsButton = document.querySelector("#clear-records");

dateInput.valueAsDate = new Date();

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    weekday: "short"
  }).format(new Date(`${value}T00:00:00`));
}

function isCurrentWeek(value) {
  const now = new Date();
  const target = new Date(`${value}T00:00:00`);
  const start = new Date(now);
  const day = now.getDay() || 7;
  start.setDate(now.getDate() - day + 1);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return target >= start && target < end;
}

function render() {
  const records = loadRecords().sort((a, b) => b.date.localeCompare(a.date));
  recordList.innerHTML = "";
  emptyState.hidden = records.length > 0;

  const total = records
    .filter((record) => isCurrentWeek(record.date))
    .reduce((sum, record) => sum + Number(record.hours), 0);
  weeklyTotal.textContent = `${total}h`;

  records.forEach((record) => {
    const item = document.createElement("li");
    item.className = "record";
    item.innerHTML = `
      <div>
        <span class="record-date">${formatDate(record.date)}</span>
        <h3>${record.project}</h3>
        <p>${record.description}</p>
      </div>
      <strong>${record.hours}h</strong>
    `;
    recordList.append(item);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const records = loadRecords();
  records.push({
    id: crypto.randomUUID(),
    date: dateInput.value,
    project: projectInput.value.trim(),
    description: descriptionInput.value.trim(),
    hours: Number(hoursInput.value)
  });
  saveRecords(records);
  form.reset();
  dateInput.valueAsDate = new Date();
  render();
});

clearRecordsButton.addEventListener("click", () => {
  if (!confirm("确认清空本地工时记录？")) return;
  saveRecords([]);
  render();
});

render();
