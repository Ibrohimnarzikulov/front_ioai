export const ALL = "__all__";
export const EXAM_SECONDS = 120 * 60;
export const EXAM_WARN_SECONDS = 10 * 60;

const LEVEL_LABELS = {
  easy: "Oson",
  oson: "Oson",
  "1": "Oson",
  medium: "O'rta",
  "o'rta": "O'rta",
  orta: "O'rta",
  "2": "O'rta",
  hard: "Qiyin",
  qiyin: "Qiyin",
  "3": "Qiyin",
};

const LEVEL_ORDER = {
  easy: 1,
  oson: 1,
  "1": 1,
  medium: 2,
  "o'rta": 2,
  orta: 2,
  "2": 2,
  hard: 3,
  qiyin: 3,
  "3": 3,
};

const TYPE_LABELS = {
  test: "Test",
  open: "Ochiq savol",
  code: "Kod",
};

export function keyOf(id) {
  return String(id);
}

export function topicOf(question) {
  const topic = question?.topic;
  return topic === undefined || topic === null || String(topic).trim() === ""
    ? "Boshqa"
    : String(topic);
}

export function normalizeType(type) {
  const value = String(type ?? "").trim().toLowerCase();
  if (["open", "ochiq", "text", "matn"].includes(value)) return "open";
  if (["code", "kod"].includes(value)) return "code";
  return "test";
}

export function typeLabel(type) {
  return TYPE_LABELS[normalizeType(type)];
}

export function levelLabel(level) {
  if (level === undefined || level === null || String(level).trim() === "") {
    return "Daraja yo'q";
  }
  const key = String(level).trim().toLowerCase();
  return LEVEL_LABELS[key] ?? String(level);
}

export function levelRank(level) {
  const key = String(level ?? "").trim().toLowerCase();
  return LEVEL_ORDER[key] ?? 99;
}

export function percent(correct, total) {
  if (!total) return 0;
  return Math.round((correct / total) * 100);
}

export function shuffle(items) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function choiceIndex(choice) {
  if (typeof choice === "number" && Number.isInteger(choice)) return choice;
  if (typeof choice === "string" && /^\d+$/.test(choice.trim())) {
    return Number(choice.trim());
  }
  return null;
}

export function isAnswered(question, choice) {
  if (choice === null || choice === undefined) return false;
  if (normalizeType(question?.type) === "open") {
    return String(choice).trim() !== "";
  }
  return true;
}

export function normalizeChoice(question, choice) {
  if (!isAnswered(question, choice)) return null;
  return normalizeType(question?.type) === "open" ? String(choice).trim() : choice;
}

export function formatAnswer(question, choice) {
  if (!isAnswered(question, choice)) return "Javob berilmadi";
  if (normalizeType(question?.type) === "open") return String(choice);

  const options = Array.isArray(question?.options) ? question.options : [];
  const index = choiceIndex(choice);
  if (index !== null && index >= 0 && index < options.length) {
    return String(options[index]);
  }
  return String(choice);
}

export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export function formatDateTime(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "Sana yo'q";
  try {
    return new Intl.DateTimeFormat("uz-UZ", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

export function topicStatsMap(entries) {
  const map = new Map();
  entries.forEach(({ topic, correct }) => {
    const name = topic || "Boshqa";
    const current = map.get(name) ?? { right: 0, total: 0 };
    current.total += 1;
    if (correct) current.right += 1;
    map.set(name, current);
  });
  return [...map.entries()];
}

export function weakTopics(topics, limit = 3) {
  return Object.entries(topics ?? {})
    .filter(([, stat]) => stat && stat.total > 0)
    .map(([name, stat]) => ({
      name,
      correct: stat.correct,
      total: stat.total,
      percent: percent(stat.correct, stat.total),
    }))
    .sort(
      (a, b) =>
        a.percent - b.percent ||
        b.total - a.total ||
        a.name.localeCompare(b.name, "uz"),
    )
    .slice(0, limit);
}
