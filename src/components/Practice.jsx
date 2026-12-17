import { useEffect, useRef, useState } from "react";
import { checkAnswer } from "../lib/api";
import {
  choiceIndex,
  normalizeChoice,
  normalizeType,
  percent,
  topicOf,
  topicStatsMap,
} from "../lib/helpers";
import {
  AnswerValue,
  ConfirmDialog,
  InlineError,
  Page,
  ProgressBar,
  QuestionMeta,
  QuestionText,
} from "./ui";

function PracticeResult({ session, results, onRetry, onExit, onOpenNotebook }) {
  const total = results.length;
  const correctCount = results.filter((item) => item.correct).length;
  const wrong = results.filter((item) => !item.correct);
  const isNotebook = session.mode === "notebook";
  const byTopic = topicStatsMap(
    results.map((item) => ({
      topic: topicOf(item.question),
      correct: item.correct,
    })),
  );

  return (
    <Page className="pb-10">
      <header>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-pen">
          {isNotebook ? "Takrorlash yakuni" : "Mashq yakuni"}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight">
          {isNotebook ? "Xatolar bilan ishlash natijasi" : "Mashq natijasi"}
        </h1>
        {session.title && (
          <p className="mt-2 text-base leading-relaxed text-ink/75">{session.title}</p>
        )}
      </header>

      <section className="card mt-5 p-5 sm:p-6" aria-label="Umumiy natija">
        <p className="text-sm font-bold text-ink/70">To'g'ri javoblar</p>
        <p className="mt-1 text-5xl font-extrabold leading-none text-pen sm:text-6xl">
          {correctCount}
          <span className="text-2xl font-bold text-ink/70"> / {total}</span>
        </p>
        <p className="mt-2 text-base font-bold">{percent(correctCount, total)}%</p>
        <p className="mt-3 text-base leading-relaxed text-ink/80">
          {isNotebook
            ? correctCount > 0
              ? `${correctCount} ta to'g'ri yechilgan savol xatolar daftaridan chiqdi.`
              : "Bu safar to'g'ri javob bo'lmadi. Xatolar daftarda qoldi."
            : wrong.length > 0
              ? `${wrong.length} ta xato javob Xatolar daftariga saqlandi.`
              : "Barcha javoblar to'g'ri. Xatolar daftariga yangi savol qo'shilmadi."}
        </p>
      </section>

      <section className="mt-6" aria-labelledby="practice-result-topics">
        <h2 id="practice-result-topics" className="text-lg font-extrabold">
          Mavzu bo'yicha natija
        </h2>
        <ul className="mt-3 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/15 bg-white">
          {byTopic.map(([name, stat]) => (
            <li
              key={name}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3"
            >
              <span className="min-w-0 break-words font-semibold">{name}</span>
              <span
                className={`shrink-0 font-extrabold ${
                  stat.right === stat.total ? "text-ok-dark" : "text-bad"
                }`}
              >
                {stat.right} / {stat.total} · {percent(stat.right, stat.total)}%
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 grid gap-3">
        {wrong.length > 0 && (
          <button
            type="button"
            onClick={() => onRetry(wrong.map((item) => item.question))}
            className="btn btn-primary w-full"
          >
            Xatolarni qayta ishlash ({wrong.length})
          </button>
        )}
        <button
          type="button"
          onClick={onExit}
          className={`btn w-full ${wrong.length === 0 ? "btn-primary" : "btn-secondary"}`}
        >
          {isNotebook ? "Xatolar daftariga qaytish" : "Bosh sahifaga qaytish"}
        </button>
        {!isNotebook && (
          <button
            type="button"
            onClick={onOpenNotebook}
            className="btn btn-secondary w-full"
          >
            Xatolar daftarini ko'rish
          </button>
        )}
      </div>
    </Page>
  );
}

export default function PracticeSession({
  session,
  onChecked,
  onRetry,
  onExit,
  onOpenNotebook,
}) {
  const total = session.list.length;
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState(() =>
    normalizeType(session.list[0]?.type) === "open" ? "" : null,
  );
  const [res, setRes] = useState(null);
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [validation, setValidation] = useState("");
  const [finished, setFinished] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);

  const feedbackRef = useRef(null);
  const headingRef = useRef(null);
  const inputRef = useRef(null);
  const controllerRef = useRef(null);
  const inFlightRef = useRef(false);
  const aliveRef = useRef(true);
  const focusHeadingRef = useRef(false);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (focusHeadingRef.current) {
      focusHeadingRef.current = false;
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [idx]);

  useEffect(() => {
    if (res) feedbackRef.current?.focus({ preventScroll: true });
  }, [res]);

  if (finished) {
    return (
      <PracticeResult
        session={session}
        results={results}
        onRetry={onRetry}
        onExit={onExit}
        onOpenNotebook={onOpenNotebook}
      />
    );
  }

  const q = session.list[idx];
  const type = normalizeType(q.type);
  const options = Array.isArray(q.options) ? q.options : [];
  const isNotebook = session.mode === "notebook";
  const correctSoFar = results.filter((item) => item.correct).length;
  const answerIndex = res ? choiceIndex(res.answer) : null;

  const submit = async (value) => {
    if (inFlightRef.current || res) return;
    const payload = normalizeChoice(q, value);

    if (payload === null) {
      setValidation(
        type === "open"
          ? "Javobni yozib, keyin tekshiring."
          : "Avval bitta variantni tanlang.",
      );
      if (type === "open") inputRef.current?.focus();
      return;
    }

    setValidation("");
    setError(null);
    inFlightRef.current = true;
    setBusy(true);

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const data = await checkAnswer(q.id, payload, controller.signal);
      if (!aliveRef.current) return;

      const correct = Boolean(data?.correct);
      const record = {
        question: q,
        choice: payload,
        correct,
        answer: data?.answer,
        why: data?.why ?? "",
      };

      setRes(record);
      setResults((previous) => [...previous, record]);
      onChecked(q, correct);
    } catch (err) {
      if (err?.name === "AbortError" || !aliveRef.current) return;
      setError(err);
    } finally {
      inFlightRef.current = false;
      if (aliveRef.current) setBusy(false);
    }
  };

  const pickOption = (index) => {
    if (res) return;
    setChoice(index);
    submit(index);
  };

  const skipQuestion = () => {
    if (inFlightRef.current || res) return;

    if (idx + 1 >= total) {
      setFinished(true);
      window.scrollTo(0, 0);
      return;
    }

    const nextQuestion = session.list[idx + 1];
    focusHeadingRef.current = true;
    setIdx(idx + 1);
    setChoice(normalizeType(nextQuestion.type) === "open" ? "" : null);
    setRes(null);
    setError(null);
    setValidation("");
    setBusy(false);
    window.scrollTo(0, 0);
  };

  const goNext = () => {
    if (!res) return;

    if (idx + 1 >= total) {
      setFinished(true);
      window.scrollTo(0, 0);
      return;
    }

    const nextQuestion = session.list[idx + 1];
    focusHeadingRef.current = true;
    setIdx(idx + 1);
    setChoice(normalizeType(nextQuestion.type) === "open" ? "" : null);
    setRes(null);
    setError(null);
    setValidation("");
    setBusy(false);
    window.scrollTo(0, 0);
  };

  const optionClass = (index) => {
    const base = "option-btn";
    if (res) {
      if (index === answerIndex) return `${base} border-ok bg-ok-soft`;
      if (index === choice) return `${base} border-bad bg-bad-soft`;
      return `${base} border-ink/15 bg-white text-ink/65`;
    }
    if (busy && choice === index) return `${base} border-pen bg-pen/5`;
    return `${base} border-ink/25 bg-white hover:border-pen hover:bg-pen/5`;
  };

  const markerClass = (index) => {
    if (res) {
      if (index === answerIndex) return "border-ok bg-ok-dark text-white";
      if (index === choice) return "border-bad bg-bad text-white";
      return "border-ink/20 bg-paper text-ink/70";
    }
    if (busy && choice === index) return "border-pen bg-pen text-white";
    return "border-ink/30 bg-paper text-ink/80";
  };

  return (
    <>
      <Page className="pb-10">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <button
            type="button"
            onClick={() => setExitOpen(true)}
            className="btn-quiet justify-self-start"
          >
            ← Chiqish
          </button>
          <p className="text-sm font-extrabold sm:text-base">
            {isNotebook ? "Xatolar daftari" : "Mashq"}
          </p>
          <p className="justify-self-end text-sm font-bold text-ink/70">
            To'g'ri: {correctSoFar}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 text-sm font-bold">
          <span>
            Savol {idx + 1} / {total}
          </span>
          <span className="min-w-0 truncate text-right text-ink/70">{session.title}</span>
        </div>
        <div className="mt-2">
          <ProgressBar
            value={idx + (res ? 1 : 0)}
            max={total}
            label="Mashq jarayoni"
          />
        </div>

        <section className="card mt-4 p-4 sm:p-6">
          <QuestionMeta question={q} />
          <QuestionText
            question={q}
            as="h2"
            headingRef={headingRef}
            className="mt-2"
          />

          {type === "open" ? (
            <form
              className="mt-5"
              onSubmit={(event) => {
                event.preventDefault();
                submit(choice);
              }}
            >
              <label
                htmlFor="practice-open-answer"
                className="text-sm font-bold text-ink/75"
              >
                Javobingiz
              </label>
              <input
                id="practice-open-answer"
                ref={inputRef}
                type="text"
                value={choice ?? ""}
                onChange={(event) => {
                  setChoice(event.target.value);
                  if (validation) setValidation("");
                }}
                disabled={busy || Boolean(res)}
                placeholder="Javobni shu yerga yozing"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="done"
                aria-invalid={Boolean(validation)}
                aria-describedby={validation ? "practice-open-validation" : undefined}
                className={`field mt-2 ${
                  res
                    ? res.correct
                      ? "border-ok bg-ok-soft"
                      : "border-bad bg-bad-soft"
                    : ""
                }`}
              />
              {validation && (
                <p
                  id="practice-open-validation"
                  role="alert"
                  className="mt-2 text-sm font-semibold text-bad"
                >
                  {validation}
                </p>
              )}
              {!res && (
                <button
                  type="submit"
                  disabled={busy}
                  className="btn btn-primary mt-3 w-full"
                >
                  {busy ? "Tekshirilmoqda..." : "Javobni tekshirish"}
                </button>
              )}
            </form>
          ) : (
            <>
              <p className="mt-4 text-sm leading-relaxed text-ink/70">
                Bitta variantni tanlang — javob darhol tekshiriladi.
              </p>
              {options.length === 0 ? (
                <div className="mt-3">
                  <p className="rounded-xl border-2 border-bad/30 bg-bad-soft p-3 text-base leading-relaxed text-ink">
                    Bu savolda javob variantlari kelmagan. Uni o'tkazib
                    yuborishingiz mumkin.
                  </p>
                  <button
                    type="button"
                    onClick={skipQuestion}
                    disabled={busy}
                    className="btn btn-secondary mt-3 w-full"
                  >
                    {idx + 1 >= total ? "Natijani ko'rish" : "Keyingi savol"}
                  </button>
                </div>
              ) : (
                <div className="mt-2.5 grid gap-2.5" role="group" aria-label="Javob variantlari">
                  {options.map((option, index) => {
                    const isCorrectOption = Boolean(res) && index === answerIndex;
                    const isMine = Boolean(res) && index === choice;
                    const letter = index < 26 ? String.fromCharCode(65 + index) : String(index + 1);
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => pickOption(index)}
                        disabled={busy || Boolean(res)}
                        aria-pressed={isMine}
                        className={optionClass(index)}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${markerClass(index)}`}
                        >
                          {letter}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block whitespace-pre-wrap break-words ${
                              type === "code"
                                ? "code-block font-mono text-sm leading-relaxed sm:text-[0.95rem]"
                                : "font-medium leading-relaxed"
                            }`}
                          >
                            {String(option)}
                          </span>
                          {isCorrectOption && (
                            <span className="mt-2 inline-flex rounded-full bg-ok-dark px-2.5 py-1 text-xs font-extrabold text-white">
                              To'g'ri javob
                            </span>
                          )}
                          {isMine && !isCorrectOption && (
                            <span className="mt-2 inline-flex rounded-full bg-bad px-2.5 py-1 text-xs font-extrabold text-white">
                              Sening javobing
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {error && (
            <InlineError
              className="mt-4"
              title="Javobni tekshirib bo'lmadi"
              error={error}
              onRetry={() => submit(choice)}
              busy={busy}
            />
          )}

          {res && (
            <div
              ref={feedbackRef}
              tabIndex={-1}
              aria-live="polite"
              className={`mt-5 rounded-xl border-2 p-4 ${
                res.correct
                  ? "border-ok/60 bg-ok-soft"
                  : "border-bad/40 bg-bad-soft"
              }`}
            >
              <p
                className={`text-lg font-extrabold ${
                  res.correct ? "text-ok-dark" : "text-bad-dark"
                }`}
              >
                {res.correct ? "To'g'ri!" : "Noto'g'ri"}
              </p>
              {!res.correct && (
                <p className="mt-2 text-base leading-relaxed text-ink">
                  <span className="font-bold">To'g'ri javob: </span>
                  <AnswerValue question={q} value={res.answer} />
                </p>
              )}
              {res.why && (
                <p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed text-ink/85">
                  <span className="font-bold">Izoh: </span>
                  {res.why}
                </p>
              )}
              <button
                type="button"
                onClick={goNext}
                className="btn btn-ink mt-4 w-full sm:w-auto"
              >
                {idx + 1 >= total ? "Natijani ko'rish" : "Keyingi savol"}
              </button>
            </div>
          )}
        </section>
      </Page>

      {exitOpen && (
        <ConfirmDialog
          title="Mashqni tashlab ketasizmi?"
          cancelLabel="Davom etish"
          confirmLabel="Ha, chiqish"
          tone="danger"
          onCancel={() => setExitOpen(false)}
          onConfirm={onExit}
        >
          <p>
            Hozirgacha bergan javoblaringiz progressga saqlanadi. Qolgan savollar
            hisoblanmaydi.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
