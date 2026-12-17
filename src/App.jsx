import { useCallback, useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const ALL = "Hammasi";

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const Shell = ({ children }) => (
  <main className="mx-auto max-w-xl px-4 py-8 sm:py-14">{children}</main>
);

export default function App() {
  const [all, setAll] = useState([]);
  const [loadState, setLoadState] = useState("loading"); // loading | ok | error
  const [phase, setPhase] = useState("home"); // home | quiz | result
  const [topic, setTopic] = useState(ALL);
  const [list, setList] = useState([]);
  const [i, setI] = useState(0);
  const [res, setRes] = useState(null);
  const [answers, setAnswers] = useState([]);

  const load = useCallback(() => {
    setLoadState("loading");
    fetch(`${API}/questions`)
      .then((r) => {
        if (!r.ok) throw new Error("bad status");
        return r.json();
      })
      .then((data) => {
        setAll(data);
        setLoadState("ok");
      })
      .catch(() => setLoadState("error"));
  }, []);

  useEffect(load, [load]);

  const topics = useMemo(() => [ALL, ...new Set(all.map((q) => q.topic))], [all]);
  const countOf = (t) => (t === ALL ? all.length : all.filter((q) => q.topic === t).length);

  const start = (t, ids) => {
    const pool = all.filter((q) => (t === ALL || q.topic === t) && (!ids || ids.includes(q.id)));
    setList(shuffle(pool));
    setI(0);
    setRes(null);
    setAnswers([]);
    setPhase("quiz");
  };

  const pick = async (choice) => {
    if (res) return;
    const q = list[i];
    try {
      const r = await fetch(`${API}/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: q.id, choice }),
      });
      const d = await r.json();
      setRes({ ...d, choice });
      setAnswers((a) => [...a, { id: q.id, topic: q.topic, correct: d.correct }]);
    } catch {
      setLoadState("error");
    }
  };

  const next = () => {
    setRes(null);
    if (i + 1 >= list.length) setPhase("result");
    else setI(i + 1);
  };

  if (loadState === "loading")
    return (
      <Shell>
        <p className="text-lg">Savollar yuklanmoqda...</p>
        <p className="mt-2 text-sm text-ink/60">
          Server uxlab yotgan bo'lsa, birinchi marta 30-50 soniya ketadi.
        </p>
      </Shell>
    );

  if (loadState === "error")
    return (
      <Shell>
        <p className="text-lg">Serverga ulanib bo'lmadi.</p>
        <p className="mt-2 text-sm text-ink/60">
          Internetni tekshiring va qayta urinib ko'ring. Server hozirgina uyg'onayotgan bo'lishi mumkin.
        </p>
        <button
          onClick={load}
          className="mt-5 rounded-lg bg-pen px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pen"
        >
          Qayta urinish
        </button>
      </Shell>
    );

  if (phase === "home")
    return (
      <Shell>
        <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">IOAI mashq daftari</h1>
        <p className="mt-3 max-w-md text-ink/70">
          Bitta savol, to'rtta variant. Javob bergach, qisqa izoh chiqadi.
        </p>

        <h2 className="mt-9 text-sm font-semibold text-ink/70">Mavzuni tanlang</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t}
              onClick={() => setTopic(t)}
              aria-pressed={topic === t}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pen ${
                topic === t
                  ? "border-pen bg-pen text-white"
                  : "border-ink/30 bg-white/70 hover:border-ink"
              }`}
            >
              {t} ({countOf(t)})
            </button>
          ))}
        </div>

        <button
          onClick={() => start(topic)}
          className="mt-8 w-full rounded-lg bg-ink px-6 py-4 text-lg font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pen sm:w-auto"
        >
          Boshlash
        </button>
      </Shell>
    );

  if (phase === "result") {
    const right = answers.filter((a) => a.correct).length;
    const wrongIds = answers.filter((a) => !a.correct).map((a) => a.id);
    const byTopic = {};
    answers.forEach((a) => {
      byTopic[a.topic] ??= { right: 0, total: 0 };
      byTopic[a.topic].total += 1;
      if (a.correct) byTopic[a.topic].right += 1;
    });
    return (
      <Shell>
        <p className="text-sm font-semibold text-ink/70">Natija</p>
        <h1 className="mt-1 text-6xl font-extrabold text-pen">
          {right}
          <span className="text-3xl text-ink/50"> / {answers.length}</span>
        </h1>

        <ul className="mt-8 divide-y divide-ink/15 rounded-xl border border-ink/20 bg-white/80">
          {Object.entries(byTopic).map(([t, v]) => (
            <li key={t} className="flex items-center justify-between px-4 py-3">
              <span>{t}</span>
              <span className={v.right === v.total ? "font-bold text-ok" : "font-bold text-bad"}>
                {v.right} / {v.total}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {wrongIds.length > 0 && (
            <button
              onClick={() => start(ALL, wrongIds)}
              className="rounded-lg bg-pen px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pen"
            >
              Xatolarni qayta ishlash ({wrongIds.length})
            </button>
          )}
          <button
            onClick={() => setPhase("home")}
            className="rounded-lg border border-ink/40 bg-white/80 px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pen"
          >
            Mavzularga qaytish
          </button>
        </div>
      </Shell>
    );
  }

  const q = list[i];
  const score = answers.filter((a) => a.correct).length;
  const optionClass = (j) => {
    const base =
      "block w-full rounded-lg border px-4 py-3 text-left text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pen";
    if (!res) return `${base} border-ink/30 bg-white hover:border-pen`;
    if (j === res.answer) return `${base} border-ok bg-ok text-white`;
    if (j === res.choice) return `${base} border-bad bg-bad text-white`;
    return `${base} border-ink/20 bg-white/60 text-ink/50`;
  };

  return (
    <Shell>
      <div className="flex items-center justify-between text-sm text-ink/70">
        <span>{q.topic}</span>
        <span>
          {i + 1} / {list.length} &middot; to'g'ri: {score}
        </span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-ink/10" role="progressbar" aria-valuenow={i + 1} aria-valuemax={list.length}>
        <div className="h-full rounded-full bg-pen transition-all" style={{ width: `${((i + 1) / list.length) * 100}%` }} />
      </div>

      <section className="mt-6 rounded-xl border border-ink/25 bg-white p-5 shadow-[4px_4px_0_0_var(--color-pen)] sm:p-7">
        <h2 className="text-xl font-bold leading-snug sm:text-2xl">{q.q}</h2>
        <div className="mt-5 space-y-3">
          {q.options.map((o, j) => (
            <button key={j} className={optionClass(j)} onClick={() => pick(j)} disabled={!!res}>
              {o}
            </button>
          ))}
        </div>

        {res && (
          <div className="mt-5" aria-live="polite">
            <p className={`font-bold ${res.correct ? "text-ok" : "text-bad"}`}>
              {res.correct ? "To'g'ri" : "Noto'g'ri"}
            </p>
            <p className="mt-1 text-ink/80">{res.why}</p>
            <button
              onClick={next}
              className="mt-4 rounded-lg bg-ink px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pen"
            >
              {i + 1 >= list.length ? "Natijani ko'rish" : "Keyingi savol"}
            </button>
          </div>
        )}
      </section>
    </Shell>
  );
}
