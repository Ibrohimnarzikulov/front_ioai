import {
  formatTime,
  keyOf,
  percent,
  topicOf,
  topicStatsMap,
} from "../lib/helpers";
import {
  AnswerValue,
  Page,
  QuestionMeta,
  QuestionText,
} from "./ui";

export default function ExamResult({
  result,
  onRetryWrong,
  onOpenNotebook,
  onHome,
}) {
  const { data, list, durationSec, score, total } = result;
  const rawItems = Array.isArray(data?.items) ? data.items : [];
  const questionById = new Map(list.map((question) => [keyOf(question.id), question]));
  const rows = rawItems
    .map((item) => ({
      ...item,
      question: questionById.get(keyOf(item.id)),
    }))
    .filter((row) => row.question);

  const correctCount = rows.filter((row) => row.correct).length;
  const wrongRows = rows.filter((row) => !row.correct);
  const byTopic = topicStatsMap(
    rows.map((row) => ({
      topic: topicOf(row.question),
      correct: Boolean(row.correct),
    })),
  );

  return (
    <Page className="pb-10">
      <header>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-pen">
          Imtihon yakuni
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight">
          Imtihon natijasi
        </h1>
        <p className="mt-2 text-base leading-relaxed text-ink/80">
          Bali, mavzular kesimi va xatolar tahlili quyida.
        </p>
      </header>

      <section className="card mt-5 p-5 sm:p-6" aria-label="Umumiy natija">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div>
            <p className="text-sm font-bold text-ink/70">Ball</p>
            <p className="mt-1 text-5xl font-extrabold leading-none text-pen sm:text-6xl">
              {score}
              <span className="text-2xl font-bold text-ink/70"> / {total}</span>
            </p>
          </div>
          <p className="text-2xl font-extrabold">{percent(score, total)}%</p>
        </div>

        <dl className="mt-4 grid gap-2 border-t-2 border-ink/10 pt-4 text-base sm:grid-cols-3 sm:gap-4">
          <div>
            <dt className="text-sm text-ink/70">Sarflangan vaqt</dt>
            <dd className="mt-0.5 font-bold tabular-nums">
              {formatTime(durationSec)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-ink/70">To'g'ri javob</dt>
            <dd className="mt-0.5 font-bold">{correctCount} ta</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/70">Xato javob</dt>
            <dd className="mt-0.5 font-bold">{wrongRows.length} ta</dd>
          </div>
        </dl>
      </section>

      <section className="mt-6" aria-labelledby="exam-result-topics">
        <h2 id="exam-result-topics" className="text-lg font-extrabold">
          Mavzu bo'yicha ball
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
                  stat.right === stat.total
                    ? "text-ok-dark"
                    : stat.right === 0
                      ? "text-bad"
                      : "text-ink"
                }`}
              >
                {stat.right} / {stat.total} · {percent(stat.right, stat.total)}%
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6" aria-labelledby="exam-errors-title">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 id="exam-errors-title" className="text-lg font-extrabold">
            Xatolar ro'yxati
          </h2>
          <span className="text-sm font-bold text-ink/70">
            {wrongRows.length} ta savol
          </span>
        </div>

        {wrongRows.length === 0 ? (
          <p className="mt-3 rounded-2xl border-2 border-ok/40 bg-ok-soft p-4 text-base font-semibold leading-relaxed text-ink">
            Xatolar yo'q — barcha javoblar to'g'ri!
          </p>
        ) : (
          <ol className="mt-3 space-y-3">
            {wrongRows.map((row, index) => {
              const question = row.question;
              return (
                <li
                  key={`${keyOf(question.id)}-${index}`}
                  className="rounded-2xl border-2 border-bad/25 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-extrabold text-bad">
                      Xato {index + 1}
                    </span>
                    <QuestionMeta question={question} />
                  </div>

                  <QuestionText
                    question={question}
                    compact
                    as="h3"
                    className="mt-2"
                  />

                  <dl className="mt-3 space-y-2.5 text-base">
                    <div>
                      <dt className="text-sm font-extrabold text-bad">
                        Sening javobing
                      </dt>
                      <dd className="mt-0.5 text-ink">
                        <AnswerValue question={question} value={row.choice} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-extrabold text-ok-dark">
                        To'g'ri javob
                      </dt>
                      <dd className="mt-0.5 text-ink">
                        <AnswerValue question={question} value={row.answer} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-extrabold text-ink/75">Izoh</dt>
                      <dd className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed text-ink/85">
                        {row.why || "Izoh berilmagan."}
                      </dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="mt-6 grid gap-3">
        {wrongRows.length > 0 && (
          <button
            type="button"
            onClick={() => onRetryWrong(wrongRows.map((row) => row.question))}
            className="btn btn-primary w-full"
          >
            Xatolarni qayta ishlash ({wrongRows.length})
          </button>
        )}
        {wrongRows.length === 0 && (
          <button type="button" onClick={onHome} className="btn btn-primary w-full">
            Bosh sahifaga qaytish
          </button>
        )}
        <button
          type="button"
          onClick={onOpenNotebook}
          className="btn btn-secondary w-full"
        >
          Xatolar daftarini ko'rish
        </button>
        {wrongRows.length > 0 && (
          <button
            type="button"
            onClick={onHome}
            className="btn btn-secondary w-full"
          >
            Bosh sahifaga qaytish
          </button>
        )}
      </div>
    </Page>
  );
}
