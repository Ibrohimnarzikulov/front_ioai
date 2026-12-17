import { useMemo, useState } from "react";
import {
  ALL,
  levelLabel,
  levelRank,
  percent,
  topicOf,
  weakTopics,
} from "../lib/helpers";

export default function Home({
  questions,
  store,
  onStartPractice,
  onStartExam,
  onOpenProgress,
  onReload,
}) {
  const [topic, setTopic] = useState(ALL);
  const [level, setLevel] = useState(ALL);

  const topics = useMemo(() => {
    const counts = new Map();
    questions.forEach((question) => {
      const name = topicOf(question);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], "uz"));
  }, [questions]);

  const levels = useMemo(() => {
    const unique = new Map();
    questions.forEach((question) => {
      const raw =
        question.level === undefined || question.level === null
          ? ""
          : String(question.level);
      if (raw.trim() !== "" && !unique.has(raw)) {
        unique.set(raw, levelLabel(raw));
      }
    });
    return [...unique.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort(
        (a, b) =>
          levelRank(a.value) - levelRank(b.value) ||
          a.label.localeCompare(b.label, "uz"),
      );
  }, [questions]);

  const sameLevel = (question, currentLevel) =>
    currentLevel === ALL || String(question.level ?? "") === String(currentLevel);

  const countFor = (topicName, currentLevel = level) =>
    questions.filter(
      (question) =>
        (topicName === ALL || topicOf(question) === topicName) &&
        sameLevel(question, currentLevel),
    ).length;

  const selectedCount = countFor(topic, level);

  const weak = useMemo(() => {
    const available = new Set(topics.map(([name]) => name));
    return weakTopics(store.topics, 6)
      .filter((item) => available.has(item.name))
      .slice(0, 3);
  }, [store.topics, topics]);

  if (!questions.length) {
    return (
      <>
        <header>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-pen">
            IOAI saralashiga tayyorgarlik
          </p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
            Mashq daftariga xush kelibsiz
          </h1>
        </header>
        <section className="card mt-6 p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">Savollar topilmadi</h2>
          <p className="mt-3 text-base leading-relaxed text-ink/80">
            Server hozircha bo'sh ro'yxat qaytardi. Birozdan keyin "Qayta
            urinish" tugmasini bosing.
          </p>
          <button
            type="button"
            onClick={onReload}
            className="btn btn-secondary mt-5 w-full sm:w-auto"
          >
            Qayta urinish
          </button>
        </section>
      </>
    );
  }

  const topicOptions = [
    { value: ALL, label: "Hammasi" },
    ...topics.map(([name]) => ({ value: name, label: name })),
  ];
  const levelOptions = [
    { value: ALL, label: "Hammasi" },
    ...levels,
  ];

  return (
    <>
      <header>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-pen">
          IOAI saralashiga tayyorgarlik
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
          Bugun qaysi mavzuni mashq qilamiz?
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink/80">
          Mavzuni tanla, savollarga javob ber va xatolaringni darhol tuzat.
          Tayyor bo'lsang, imtihon rejimini sinab ko'r.
        </p>
      </header>

      <section aria-labelledby="setup-title" className="card mt-6 p-4 sm:p-6">
        <h2 id="setup-title" className="text-lg font-extrabold">
          Mashq sozlamalari
        </h2>

        <fieldset className="mt-4">
          <legend className="text-sm font-bold text-ink/75">Mavzu</legend>
          <div className="mt-2 grid gap-2">
            {topicOptions.map((option, index) => {
              const active = topic === option.value;
              const count = countFor(option.value, level);
              const inputId = `topic-option-${index}`;
              return (
                <div key={option.value} className="relative">
                  <input
                    id={inputId}
                    type="radio"
                    name="home-topic"
                    value={option.value}
                    checked={active}
                    onChange={() => setTopic(option.value)}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={inputId}
                    className={`flex min-h-14 items-center gap-3 rounded-xl border-2 px-4 py-3 text-base transition-colors peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pen ${
                      active
                        ? "border-pen bg-pen/5"
                        : "border-ink/20 bg-white hover:border-pen/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                        active ? "border-pen" : "border-ink/40"
                      }`}
                    >
                      {active && <span className="block h-2.5 w-2.5 rounded-full bg-pen" />}
                    </span>
                    <span className="min-w-0 flex-1 break-words font-semibold">
                      {option.label}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-sm font-bold ${
                        active ? "bg-pen text-white" : "bg-paper text-ink/75"
                      }`}
                    >
                      {count} ta
                    </span>
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-sm font-bold text-ink/75">Qiyinlik</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {levelOptions.map((option, index) => {
              const active = level === option.value;
              const inputId = `level-option-${index}`;
              return (
                <div key={option.value} className="relative">
                  <input
                    id={inputId}
                    type="radio"
                    name="home-level"
                    value={option.value}
                    checked={active}
                    onChange={() => setLevel(option.value)}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={inputId}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pen ${
                      active
                        ? "border-pen bg-pen/5 text-pen"
                        : "border-ink/20 bg-white text-ink hover:border-pen/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                        active ? "border-pen" : "border-ink/40"
                      }`}
                    >
                      {active && <span className="block h-2 w-2 rounded-full bg-pen" />}
                    </span>
                    {option.label}
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 grid gap-4">
          <div>
            <button
              type="button"
              onClick={() => onStartPractice(topic, level)}
              disabled={selectedCount === 0}
              className="btn btn-primary w-full"
            >
              Mashq boshlash
            </button>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/70" aria-live="polite">
              {selectedCount > 0
                ? `${selectedCount} ta savol tanlandi. Javobdan keyin darhol izoh chiqadi.`
                : "Bu tanlovda savol yo'q. Boshqa mavzu yoki qiyinlikni tanlang."}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={onStartExam}
              disabled={!questions.length}
              className="btn btn-secondary w-full"
            >
              Imtihon rejimi
            </button>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
              Barcha {questions.length} savol aralash, 120 daqiqa.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="weak-title" className="card mt-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 id="weak-title" className="text-lg font-extrabold">
            Zaif mavzular
          </h2>
          <button type="button" onClick={onOpenProgress} className="btn-quiet">
            Progressni ko'rish
          </button>
        </div>

        {weak.length === 0 ? (
          <p className="mt-2 text-base leading-relaxed text-ink/75">
            Hali natija yo'q. Birinchi mashqdan keyin eng zaif 3 mavzu shu yerda
            ko'rinadi.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {weak.map((item) => (
              <li
                key={item.name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper/75 p-3"
              >
                <div className="min-w-0 flex-1 basis-40">
                  <p className="break-words font-bold">{item.name}</p>
                  <p className="mt-0.5 text-sm text-ink/70">
                    {percent(item.correct, item.total)}% to'g'ri · {item.total} javob
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onStartPractice(item.name, ALL)}
                  aria-label={`${item.name} mavzusini mashq qilish`}
                  className="btn btn-secondary min-h-11 shrink-0 px-4 py-2 text-sm"
                >
                  Mashq qilish
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
