import {
  ALL,
  formatDateTime,
  formatTime,
  percent,
  weakTopics,
} from "../lib/helpers";
import { Page } from "./ui";

function ExamChart({ exams }) {
  const chronological = [...exams].reverse();
  const width = 340;
  const height = 204;
  const left = 36;
  const right = 8;
  const top = 24;
  const bottom = 30;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const slot = plotWidth / Math.max(chronological.length, 1);
  const barWidth = Math.min(26, Math.max(8, slot * 0.55));
  const summary = chronological
    .map((exam, index) => `${index + 1}-imtihon: ${exam.percent}%`)
    .join(", ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby="exam-chart-title exam-chart-desc"
      className="mx-auto h-auto w-full max-w-xl"
    >
      <title id="exam-chart-title">Oxirgi imtihon natijalari</title>
      <desc id="exam-chart-desc">
        Ustunlar chapdan o'ngga eskisidan yangisiga: {summary}.
      </desc>

      {[0, 50, 100].map((tick) => {
        const y = top + plotHeight * (1 - tick / 100);
        return (
          <g key={tick}>
            <line
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              stroke="var(--color-grid)"
              strokeWidth="1.5"
            />
            <text
              x={left - 7}
              y={y + 4}
              textAnchor="end"
              fontSize="12"
              fill="#5c626f"
            >
              {tick}%
            </text>
          </g>
        );
      })}

      <line
        x1={left}
        x2={width - right}
        y1={top + plotHeight}
        y2={top + plotHeight}
        stroke="#1b2233"
        strokeWidth="1.5"
      />

      {chronological.map((exam, index) => {
        const value = Math.min(100, Math.max(0, exam.percent));
        const barHeight = Math.max(2, (plotHeight * value) / 100);
        const x = left + slot * index + (slot - barWidth) / 2;
        const y = top + plotHeight - barHeight;
        const latest = index === chronological.length - 1;
        return (
          <g key={`${exam.date}-${index}`}>
            <title>
              {`${index + 1}-imtihon: ${exam.score}/${exam.total}, ${value}%`}
            </title>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx="4"
              fill={latest ? "var(--color-pen)" : "#9db1ec"}
            />
            <text
              x={x + barWidth / 2}
              y={Math.max(12, y - 6)}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#1b2233"
            >
              {value}%
            </text>
            <text
              x={x + barWidth / 2}
              y={height - 8}
              textAnchor="middle"
              fontSize="12"
              fill="#5c626f"
            >
              {index + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Progress({ store, onStartPractice, onStartExam }) {
  const topicRows = Object.entries(store.topics)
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
    );

  const weakest = weakTopics(store.topics, 3);
  const exams = store.exams.slice(0, 10);
  const chronological = [...exams].reverse();

  return (
    <Page>
      <header>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-pen">
          Statistika
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight">Progress</h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink/80">
          Har bir urinish shu brauzerda yig'iladi. Foiz mashq, imtihon va
          takrorlashdagi barcha javoblaring asosida hisoblanadi.
        </p>
      </header>

      <section className="card mt-6 p-4 sm:p-6" aria-labelledby="progress-topics-title">
        <h2 id="progress-topics-title" className="text-lg font-extrabold">
          Mavzular bo'yicha foiz
        </h2>

        {topicRows.length === 0 ? (
          <div className="mt-2">
            <p className="text-base leading-relaxed text-ink/75">
              Hali natijalar yo'q. Mashq yoki imtihonni tugatgach, mavzular
              bo'yicha foiz shu yerda chiqadi.
            </p>
            <button
              type="button"
              onClick={() => onStartPractice(ALL, ALL)}
              className="btn btn-primary mt-4 w-full sm:w-auto"
            >
              Mashqni boshlash
            </button>
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {topicRows.map((row) => (
              <li key={row.name}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="min-w-0 break-words font-bold">{row.name}</span>
                  <span className="shrink-0 text-lg font-extrabold">
                    {row.percent}%
                  </span>
                </div>
                <div
                  className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-ink/10"
                  role="progressbar"
                  aria-label={`${row.name}: ${row.percent}%`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={row.percent}
                >
                  <div
                    className={`h-full rounded-full ${
                      row.percent < 50
                        ? "bg-bad"
                        : row.percent < 80
                          ? "bg-pen"
                          : "bg-ok"
                    }`}
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-sm text-ink/70">
                  {row.correct} / {row.total} to'g'ri javob
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card mt-4 p-4 sm:p-6" aria-labelledby="exam-history-title">
        <h2 id="exam-history-title" className="text-lg font-extrabold">
          Oxirgi imtihon natijalari
        </h2>

        {exams.length === 0 ? (
          <div className="mt-2">
            <p className="text-base leading-relaxed text-ink/75">
              Hali imtihon topshirmagansiz. Natijangiz shu yerda ustunli grafik
              bo'lib chiqadi.
            </p>
            <button
              type="button"
              onClick={onStartExam}
              className="btn btn-secondary mt-4 w-full sm:w-auto"
            >
              Imtihonni boshlash
            </button>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm leading-relaxed text-ink/70">
              Chapdan o'ngga: eskisidan yangisiga. Eng ko'pi 10 ta natija
              saqlanadi.
            </p>
            <div className="mt-3">
              <ExamChart exams={exams} />
            </div>
            <ol className="mt-4 divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/15">
              {chronological.map((exam, index) => (
                <li
                  key={`${exam.date}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 bg-white px-3.5 py-3 text-sm sm:text-base"
                >
                  <span className="font-bold text-pen">{index + 1}-imtihon</span>
                  <span className="text-ink/70">{formatDateTime(exam.date)}</span>
                  <span className="text-ink/75">
                    {exam.score} / {exam.total} · {formatTime(exam.durationSec)}
                  </span>
                  <span className="font-extrabold">{exam.percent}%</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>

      <section className="card mt-4 p-4 sm:p-6" aria-labelledby="weakest-title">
        <h2 id="weakest-title" className="text-lg font-extrabold">
          Eng zaif 3 mavzu
        </h2>

        {weakest.length === 0 ? (
          <div className="mt-2">
            <p className="text-base leading-relaxed text-ink/75">
              Zaif mavzuni aniqlash uchun avval bir nechta savolga javob bering.
            </p>
            <button
              type="button"
              onClick={() => onStartPractice(ALL, ALL)}
              className="btn btn-primary mt-4 w-full sm:w-auto"
            >
              Mashqni boshlash
            </button>
          </div>
        ) : (
          <ol className="mt-3 space-y-2">
            {weakest.map((item, index) => (
              <li
                key={item.name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper/75 p-3"
              >
                <div className="flex min-w-0 flex-1 basis-40 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-pen/30 bg-white text-sm font-extrabold text-pen"
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="break-words font-bold">{item.name}</p>
                    <p className="mt-0.5 text-sm text-ink/70">
                      {item.percent}% to'g'ri · {item.total} javob
                    </p>
                  </div>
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
          </ol>
        )}

        {weakest.length > 0 && weakest.length < 3 && (
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            Ro'yxat to'lishi uchun yana {3 - weakest.length} ta mavzuni mashq
            qiling.
          </p>
        )}
      </section>
    </Page>
  );
}
