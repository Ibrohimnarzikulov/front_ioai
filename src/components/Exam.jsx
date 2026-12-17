import { useCallback, useEffect, useRef, useState } from "react";
import { gradeExam } from "../lib/api";
import {
  EXAM_WARN_SECONDS,
  formatTime,
  isAnswered,
  keyOf,
  normalizeChoice,
  normalizeType,
} from "../lib/helpers";
import {
  ConfirmDialog,
  InlineError,
  QuestionMeta,
  QuestionText,
} from "./ui";

export default function ExamSession({ exam, onExit, onGraded }) {
  const { list, startedAt, deadline } = exam;
  const total = list.length;

  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [now, setNow] = useState(() => Date.now());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [gradeError, setGradeError] = useState(null);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const finishingRef = useRef(false);
  const aliveRef = useRef(true);
  const headingRef = useRef(null);
  const overlayRef = useRef(null);
  const focusHeadingRef = useRef(false);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (focusHeadingRef.current) {
      focusHeadingRef.current = false;
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [idx]);

  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
  const timeUp = remaining <= 0;
  const showOverlay = timeUp || finishing;
  const timerDanger = remaining <= EXAM_WARN_SECONDS;

  const runGrade = useCallback(async () => {
    if (finishingRef.current) return;

    finishingRef.current = true;
    setFinishing(true);
    setGradeError(null);
    setConfirmOpen(false);

    const payload = list.map((question) => ({
      id: question.id,
      choice: normalizeChoice(question, answersRef.current[keyOf(question.id)]),
    }));

    try {
      const data = await gradeExam(payload);
      if (!aliveRef.current) return;
      onGraded({ data, list, startedAt, finishedAt: Date.now() });
    } catch (error) {
      if (!aliveRef.current) return;
      finishingRef.current = false;
      setFinishing(false);
      setGradeError(error);
    }
  }, [list, startedAt, onGraded]);

  useEffect(() => {
    if (timeUp && !finishingRef.current && !gradeError) {
      runGrade();
    }
  }, [timeUp, gradeError, runGrade]);

  useEffect(() => {
    if (!showOverlay) return undefined;
    const timer = window.setTimeout(
      () => overlayRef.current?.focus({ preventScroll: true }),
      0,
    );
    return () => window.clearTimeout(timer);
  }, [showOverlay]);

  const q = list[idx];
  const type = normalizeType(q.type);
  const options = Array.isArray(q.options) ? q.options : [];
  const rawValue = answers[keyOf(q.id)];
  const value = type === "open" ? rawValue ?? "" : rawValue;
  const answeredCount = list.filter((question) =>
    isAnswered(question, answers[keyOf(question.id)]),
  ).length;
  const unansweredCount = total - answeredCount;

  const updateAnswer = (nextValue) => {
    if (showOverlay) return;
    setAnswers((previous) => ({
      ...previous,
      [keyOf(q.id)]: nextValue,
    }));
  };

  const goTo = (nextIndex) => {
    if (showOverlay || nextIndex < 0 || nextIndex >= total) return;
    if (nextIndex !== idx) focusHeadingRef.current = true;
    setIdx(nextIndex);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <div
        inert={showOverlay || confirmOpen || exitOpen ? "" : undefined}
        className="mx-auto w-full max-w-2xl px-4 pb-10 pt-4"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <button
            type="button"
            onClick={() => setExitOpen(true)}
            disabled={showOverlay}
            className="btn-quiet justify-self-start"
          >
            ← Chiqish
          </button>
          <p className="text-base font-extrabold">Imtihon</p>
          <p className="justify-self-end text-sm font-bold text-ink/70">
            {answeredCount} / {total} javob
          </p>
        </div>

        <div className="sticky top-0 z-20 -mx-4 mt-2 border-y-2 border-ink/10 bg-paper/95 px-4 py-3 backdrop-blur-sm">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
            <p className="text-sm font-bold sm:text-base">
              Savol <span className="text-pen">{idx + 1}</span> / {total}
            </p>
            <p
              role="timer"
              aria-label={`Qolgan vaqt: ${formatTime(remaining)}`}
              className={`rounded-lg border-2 px-2.5 py-1 font-mono text-base font-extrabold tabular-nums sm:text-lg ${
                timerDanger
                  ? "border-bad bg-bad-soft text-bad-dark"
                  : "border-ink/20 bg-white text-ink"
              }`}
            >
              {formatTime(remaining)}
            </p>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={showOverlay}
              className="btn btn-primary min-h-11 px-3.5 py-2 text-sm sm:px-4"
            >
              Yakunlash
            </button>
          </div>
        </div>

        {gradeError && !timeUp && (
          <InlineError
            className="mt-4"
            title="Natijani hisoblab bo'lmadi"
            error={gradeError}
            onRetry={runGrade}
            busy={finishing}
          />
        )}

        <section className="card mt-4 p-4 sm:p-6">
          <QuestionMeta question={q} />
          <QuestionText
            question={q}
            as="h1"
            headingRef={headingRef}
            className="mt-2"
          />

          {type === "open" ? (
            <div className="mt-5">
              <label
                htmlFor="exam-open-answer"
                className="text-sm font-bold text-ink/75"
              >
                Javobingiz
              </label>
              <input
                id="exam-open-answer"
                type="text"
                value={value}
                onChange={(event) => updateAnswer(event.target.value)}
                disabled={showOverlay}
                placeholder="Javobni shu yerga yozing"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="done"
                className="field mt-2"
              />
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                Javobni keyinroq o'zgartirishingiz mumkin.
              </p>
            </div>
          ) : (
            <>
              <p className="mt-4 text-sm leading-relaxed text-ink/70">
                Bitta variantni tanlang. Javobni keyinroq o'zgartirish mumkin.
              </p>
              {options.length === 0 ? (
                <p className="mt-3 rounded-xl border-2 border-bad/30 bg-bad-soft p-3 text-base text-ink">
                  Bu savolda javob variantlari yo'q. Keyingi savolga o'ting.
                </p>
              ) : (
                <div className="mt-2.5 grid gap-2.5" role="radiogroup" aria-label="Javob variantlari">
                  {options.map((option, index) => {
                    const selected = value === index;
                    const letter = index < 26 ? String.fromCharCode(65 + index) : String(index + 1);
                    return (
                      <button
                        key={index}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={showOverlay}
                        onClick={() => updateAnswer(index)}
                        className={`option-btn ${
                          selected
                            ? "border-pen bg-pen/5"
                            : "border-ink/25 bg-white hover:border-pen hover:bg-pen/5"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${
                            selected
                              ? "border-pen bg-pen text-white"
                              : "border-ink/30 bg-paper text-ink/80"
                          }`}
                        >
                          {letter}
                        </span>
                        <span
                          className={`min-w-0 flex-1 whitespace-pre-wrap break-words ${
                            type === "code"
                              ? "code-block font-mono text-sm leading-relaxed sm:text-[0.95rem]"
                              : "font-medium leading-relaxed"
                          }`}
                        >
                          {String(option)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => goTo(idx - 1)}
              disabled={idx === 0 || showOverlay}
              className="btn btn-secondary w-full"
            >
              Oldingi savol
            </button>
            {idx === total - 1 ? (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                disabled={showOverlay}
                className="btn btn-ink w-full"
              >
                Yakunlash
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goTo(idx + 1)}
                disabled={showOverlay}
                className="btn btn-ink w-full"
              >
                Keyingi savol
              </button>
            )}
          </div>
        </section>

        <section aria-labelledby="exam-map-title" className="card mt-4 p-4 sm:p-6">
          <h2 id="exam-map-title" className="text-base font-extrabold sm:text-lg">
            Savollar xaritasi
          </h2>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink/70 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded border-2 border-pen bg-white ring-2 ring-pen ring-offset-1 ring-offset-white"
              />
              Hozirgi savol
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded border-2 border-pen bg-pen"
              />
              Javob berilgan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded border-2 border-ink/30 bg-white"
              />
              Javob berilmagan
            </span>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {list.map((question, index) => {
              const answered = isAnswered(question, answers[keyOf(question.id)]);
              const current = index === idx;
              const label = `${index + 1}-savol, ${
                answered ? "javob berilgan" : "javob berilmagan"
              }${current ? ", hozirgi savol" : ""}`;
              return (
                <button
                  key={keyOf(question.id)}
                  type="button"
                  aria-label={label}
                  aria-current={current ? "step" : undefined}
                  disabled={showOverlay}
                  onClick={() => goTo(index)}
                  className={`nav-number min-h-11 ${
                    answered
                      ? "border-pen bg-pen text-white hover:bg-pen-dark"
                      : "border-ink/25 bg-white text-ink hover:border-pen"
                  } ${
                    current ? "ring-[3px] ring-pen ring-offset-2 ring-offset-white" : ""
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {showOverlay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-paper/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exam-overlay-title"
        >
          <div
            ref={overlayRef}
            tabIndex={-1}
            className="card w-full max-w-md p-5 sm:p-6"
          >
            <h2 id="exam-overlay-title" className="text-2xl font-extrabold leading-snug">
              {timeUp ? "Vaqt tugadi" : "Imtihon yakunlanmoqda"}
            </h2>
            {gradeError ? (
              <>
                <p className="mt-2 text-base leading-relaxed text-ink/80">
                  Javoblaringiz saqlanib turibdi, lekin natijani hisoblab bo'lmadi.
                </p>
                <InlineError
                  className="mt-4"
                  title="Natijani yuborib bo'lmadi"
                  error={gradeError}
                  onRetry={runGrade}
                  busy={finishing}
                />
              </>
            ) : (
              <p className="mt-2 text-base leading-relaxed text-ink/80" role="status">
                {timeUp
                  ? "Vaqt tugadi. Javoblaringiz tekshirilmoqda, natija tez orada chiqadi."
                  : "Javoblaringiz tekshirilmoqda. Sahifani yopmang."}
              </p>
            )}
          </div>
        </div>
      )}

      {!showOverlay && confirmOpen && (
        <ConfirmDialog
          title="Imtihonni yakunlaysizmi?"
          cancelLabel="Davom etish"
          confirmLabel="Ha, yakunlash"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={runGrade}
        >
          <p>
            {unansweredCount > 0
              ? `${unansweredCount} ta savolga javob bermadingiz. Ular noto'g'ri hisoblanadi.`
              : "Barcha savollarga javob berdingiz."}{" "}
            Yakunlagandan keyin javobni o'zgartirib bo'lmaydi.
          </p>
        </ConfirmDialog>
      )}

      {!showOverlay && exitOpen && (
        <ConfirmDialog
          title="Imtihondan chiqasizmi?"
          cancelLabel="Imtihonni davom ettirish"
          confirmLabel="Ha, chiqish"
          tone="danger"
          onCancel={() => setExitOpen(false)}
          onConfirm={onExit}
        >
          <p>
            Javoblaringiz saqlanmaydi va natija hisoblanmaydi. Imtihonni qaytadan
            boshlashga to'g'ri keladi.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
