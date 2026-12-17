import { useEffect, useId, useRef, useState } from "react";
import { errorHelp } from "../lib/api";
import {
  formatAnswer,
  levelLabel,
  normalizeType,
  topicOf,
  typeLabel,
} from "../lib/helpers";

export function Page({ children, className = "" }) {
  return (
    <div className={`mx-auto w-full max-w-2xl px-4 py-6 sm:py-9 ${className}`}>
      {children}
    </div>
  );
}

export function Brand({ onClick }) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-pen bg-white text-xl font-extrabold text-pen shadow-[2px_2px_0_0_var(--color-pen)]"
      >
        ∑
      </span>
      <span className="text-lg font-extrabold leading-tight sm:text-xl">
        IOAI mashq daftari
      </span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-12 items-center gap-3 rounded-xl text-left"
      >
        {content}
      </button>
    );
  }

  return <div className="flex items-center gap-3">{content}</div>;
}

const NAV_ITEMS = [
  { id: "home", label: "Bosh sahifa" },
  { id: "notebook", label: "Xatolar" },
  { id: "progress", label: "Progress" },
  { id: "formulas", label: "Formulalar" },
];

export function SiteHeader({ active, onNavigate }) {
  return (
    <header className="border-b-2 border-ink/10 bg-paper/90">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 pb-3 pt-5">
        <Brand onClick={() => onNavigate("home")} />
        <nav
          aria-label="Asosiy sahifalar"
          className="grid grid-cols-4 gap-1.5 rounded-2xl border border-ink/10 bg-white/80 p-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`min-h-11 rounded-xl px-1.5 py-2 text-[0.8rem] font-bold leading-tight transition-colors sm:text-sm ${
                  isActive
                    ? "bg-pen text-white"
                    : "text-ink hover:bg-pen/10 hover:text-pen"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-2xl px-4 pb-8 pt-2 text-center text-sm leading-relaxed text-ink/70">
      Natijalar va xatolar shu brauzerda saqlanadi.
    </footer>
  );
}

export function LoadingScreen({ onRetry }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className="card p-5 sm:p-6" aria-live="polite">
      <h1 className="text-xl font-extrabold leading-snug sm:text-2xl">
        {slow
          ? "Server uyg'onmoqda, 30-50 soniya kuting"
          : "Savollar yuklanmoqda..."}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-ink/75">
        {slow
          ? "Birinchi so'rov server uyg'onishini kutadi. Sahifani yopmang."
          : "Server uxlab yotgan bo'lsa, uyg'onishi 30-50 soniya olishi mumkin."}
      </p>
      <button type="button" onClick={onRetry} className="btn btn-secondary mt-6 w-full sm:w-auto">
        Qayta urinish
      </button>
    </section>
  );
}

export function ErrorScreen({ error, onRetry }) {
  const isNetwork = error?.kind === "network";

  return (
    <section className="card p-5 sm:p-6" role="alert">
      <p className="text-sm font-bold uppercase tracking-wide text-bad">
        Ulanish xatosi
      </p>
      <h1 className="mt-2 text-2xl font-extrabold leading-snug">
        {isNetwork ? "Serverga ulanib bo'lmadi" : "Savollarni yuklab bo'lmadi"}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-ink/80">
        {errorHelp(error)}
      </p>
      <p className="mt-2 text-base leading-relaxed text-ink/75">
        Agar xato takrorlansa, internet aloqasini tekshiring yoki birozdan keyin
        qayta urinib ko'ring.
      </p>
      <button type="button" onClick={onRetry} className="btn btn-primary mt-6 w-full sm:w-auto">
        Qayta urinish
      </button>
    </section>
  );
}

export function InlineError({ error, onRetry, busy = false, title = "So'rov bajarilmadi", className = "" }) {
  return (
    <div
      role="alert"
      className={`rounded-xl border-2 border-bad/35 bg-bad-soft p-4 ${className}`}
    >
      <p className="font-extrabold text-bad-dark">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-ink sm:text-base">
        {errorHelp(error)}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={busy}
          className="btn btn-secondary mt-3 w-full sm:w-auto"
        >
          {busy ? "Yuborilmoqda..." : "Qayta urinish"}
        </button>
      )}
    </div>
  );
}

export function ConfirmDialog({
  title,
  children,
  cancelLabel = "Bekor qilish",
  confirmLabel = "Tasdiqlash",
  onCancel,
  onConfirm,
  busy = false,
  tone = "primary",
}) {
  const titleId = useId();
  const panelRef = useRef(null);
  const cancelRef = useRef(onCancel);
  const busyRef = useRef(busy);
  cancelRef.current = onCancel;
  busyRef.current = busy;

  useEffect(() => {
    const panel = panelRef.current;
    const previous = document.activeElement;
    const getFocusable = () =>
      Array.from(
        panel?.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    const initial = panel?.querySelector("[data-autofocus]") || getFocusable()[0];
    initial?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        if (!busyRef.current) {
          event.preventDefault();
          cancelRef.current?.();
        }
        return;
      }
      if (event.key !== "Tab") return;

      const items = getFocusable();
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const inside = panel?.contains(document.activeElement);

      if (event.shiftKey && (!inside || document.activeElement === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (!inside || document.activeElement === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previous && typeof previous.focus === "function") previous.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-4 sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-ink bg-paper p-5 shadow-xl sm:p-6"
      >
        <h2 id={titleId} className="text-xl font-extrabold leading-snug">
          {title}
        </h2>
        <div className="mt-2 text-base leading-relaxed text-ink/80">{children}</div>
        <div className="mt-5 grid gap-2 sm:flex sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            data-autofocus
            className="btn btn-secondary w-full sm:w-auto"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`btn w-full sm:w-auto ${tone === "danger" ? "btn-danger" : "btn-primary"}`}
          >
            {busy ? "Yuborilmoqda..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function QuestionMeta({ question }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/70">
      <span className="font-bold text-pen">{topicOf(question)}</span>
      <span aria-hidden="true">·</span>
      <span>{levelLabel(question.level)}</span>
      <span aria-hidden="true">·</span>
      <span>{typeLabel(question.type)}</span>
    </div>
  );
}

export function QuestionText({
  question,
  compact = false,
  as: Tag = "h2",
  headingRef,
  id,
  className = "",
}) {
  const type = normalizeType(question?.type);
  const text = String(question?.q ?? "");
  const headingClass = compact
    ? "text-base font-bold leading-relaxed"
    : "text-xl font-bold leading-snug sm:text-2xl";
  const refProps = headingRef
    ? { ref: headingRef, tabIndex: -1 }
    : {};

  if (type === "code") {
    return (
      <Tag id={id} {...refProps} className={`${headingClass} ${className}`}>
        <pre
          className={`code-block whitespace-pre-wrap break-words rounded-xl border border-ink/15 bg-[#eef2f9] font-mono font-medium text-ink ${
            compact
              ? "p-3 text-sm leading-relaxed"
              : "p-4 text-[0.95rem] leading-relaxed sm:text-base"
          }`}
        >
          {text}
        </pre>
      </Tag>
    );
  }

  return (
    <Tag
      id={id}
      {...refProps}
      className={`${headingClass} whitespace-pre-wrap break-words ${className}`}
    >
      {text}
    </Tag>
  );
}

export function AnswerValue({ question, value }) {
  const text = formatAnswer(question, value);
  const missing = text === "Javob berilmadi";
  const isCode = normalizeType(question?.type) === "code" && !missing;

  return (
    <span
      className={`whitespace-pre-wrap break-words ${
        isCode ? "font-mono text-sm sm:text-[0.95rem]" : ""
      } ${missing ? "italic text-ink/70" : ""}`}
    >
      {text}
    </span>
  );
}

export function ProgressBar({ value, max, label }) {
  const safeMax = Math.max(0, max || 0);
  const safeValue = Math.min(safeMax, Math.max(0, value || 0));
  const pct = safeMax ? Math.round((safeValue / safeMax) * 100) : 0;

  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-ink/10"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
      aria-valuetext={`${safeValue} / ${safeMax} (${pct}%)`}
    >
      <div className="h-full rounded-full bg-pen" style={{ width: `${pct}%` }} />
    </div>
  );
}
