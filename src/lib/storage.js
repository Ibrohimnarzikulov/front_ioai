import { useEffect, useState } from "react";
import { keyOf, percent, topicOf } from "./helpers";

const STORAGE_KEY = "ioai_mashq_v1";

function emptyStore() {
  return { notebook: {}, topics: {}, exams: [] };
}

function toCount(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function sanitizeStore(raw) {
  const store = emptyStore();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return store;

  if (raw.notebook && typeof raw.notebook === "object" && !Array.isArray(raw.notebook)) {
    Object.entries(raw.notebook).forEach(([id, entry]) => {
      if (!entry || typeof entry !== "object") return;
      const now = Date.now();
      store.notebook[id] = {
        addedAt: Number.isFinite(Number(entry.addedAt)) ? Number(entry.addedAt) : now,
        lastAt: Number.isFinite(Number(entry.lastAt)) ? Number(entry.lastAt) : now,
        count: Math.max(1, Math.round(toCount(entry.count) || 1)),
      };
    });
  }

  if (raw.topics && typeof raw.topics === "object" && !Array.isArray(raw.topics)) {
    Object.entries(raw.topics).forEach(([topic, stat]) => {
      if (!stat || typeof stat !== "object") return;
      const total = Math.round(toCount(stat.total));
      if (!total) return;
      store.topics[topic] = {
        correct: Math.min(total, Math.round(toCount(stat.correct))),
        total,
      };
    });
  }

  if (Array.isArray(raw.exams)) {
    store.exams = raw.exams
      .filter((exam) => exam && typeof exam === "object" && toCount(exam.total) > 0)
      .map((exam) => {
        const total = Math.round(toCount(exam.total));
        const score = Math.min(total, Math.round(toCount(exam.score)));
        return {
          date: Number.isFinite(Number(exam.date)) ? Number(exam.date) : Date.now(),
          score,
          total,
          percent: Number.isFinite(Number(exam.percent))
            ? Math.min(100, Math.max(0, Math.round(Number(exam.percent))))
            : percent(score, total),
          durationSec: Math.max(0, Math.round(toCount(exam.durationSec))),
        };
      })
      .slice(0, 10);
  }

  return store;
}

export function loadStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    return sanitizeStore(JSON.parse(raw));
  } catch {
    return emptyStore();
  }
}

export function useStore() {
  const [store, setStore] = useState(loadStore);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Brauzer xotirasi to'lgan yoki o'chirilgan bo'lsa, sayt ishlashda davom etadi.
    }
  }, [store]);

  return [store, setStore];
}

function addMistake(notebook, id, timestamp) {
  const key = keyOf(id);
  const previous = notebook[key];
  return {
    ...notebook,
    [key]: {
      addedAt: previous?.addedAt ?? timestamp,
      lastAt: timestamp,
      count: (previous?.count ?? 0) + 1,
    },
  };
}

function applyToTopic(topics, topic, correct) {
  const name = topic || "Boshqa";
  const previous = topics[name] ?? { correct: 0, total: 0 };
  return {
    ...topics,
    [name]: {
      correct: previous.correct + (correct ? 1 : 0),
      total: previous.total + 1,
    },
  };
}

export function recordCheck(store, question, correct) {
  const now = Date.now();
  const idKey = keyOf(question.id);
  const notebook = { ...store.notebook };

  if (correct) {
    delete notebook[idKey];
  }

  return {
    ...store,
    topics: applyToTopic(store.topics, topicOf(question), Boolean(correct)),
    notebook: correct ? notebook : addMistake(notebook, question.id, now),
  };
}

export function recordExam(store, { items, score, total, durationSec, date }) {
  const now = date ?? Date.now();
  let topics = { ...store.topics };
  let notebook = { ...store.notebook };

  items.forEach((item) => {
    topics = applyToTopic(topics, item.topic, Boolean(item.correct));
    if (item.correct) {
      delete notebook[keyOf(item.id)];
    } else {
      notebook = addMistake(notebook, item.id, now);
    }
  });

  const safeTotal = Math.max(0, Math.round(toCount(total)));
  const safeScore = Math.min(safeTotal, Math.max(0, Math.round(toCount(score))));
  const exam = {
    date: now,
    score: safeScore,
    total: safeTotal,
    percent: percent(safeScore, safeTotal),
    durationSec: Math.max(0, Math.round(toCount(durationSec))),
  };

  return {
    ...store,
    topics,
    notebook,
    exams: [exam, ...store.exams].slice(0, 10),
  };
}
