import { levelLabel, topicOf, typeLabel } from "../lib/helpers";
import { Page, QuestionText } from "./ui";

export default function Notebook({ items, onStartReview, onHome }) {
  const count = items.length;

  return (
    <Page>
      <header>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-pen">
          Takrorlash
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight">
          Xatolar daftari
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink/80">
          Noto'g'ri javob bergan savollaring shu yerda saqlanadi. To'g'ri
          yechsang, savol daftardan avtomatik chiqadi.
        </p>
      </header>

      {count === 0 ? (
        <section className="card mt-6 p-5 text-center sm:p-6">
          <h2 className="text-xl font-extrabold">Daftar bo'sh</h2>
          <p className="mt-2 text-base leading-relaxed text-ink/80">
            Hozircha xatolar yo'q. Mashqda noto'g'ri javob bergan savollar shu
            yerda to'planadi.
          </p>
          <button
            type="button"
            onClick={onHome}
            className="btn btn-primary mt-5 w-full sm:w-auto"
          >
            Mashqni boshlash
          </button>
        </section>
      ) : (
        <>
          <section className="card mt-6 p-4 sm:p-6" aria-label="Takrorlash uchun savollar">
            <p className="text-sm font-bold text-ink/70">Takrorlash kerak</p>
            <p className="mt-1 text-4xl font-extrabold leading-none text-pen">
              {count}
              <span className="text-xl font-bold text-ink/70"> ta savol</span>
            </p>
            <button
              type="button"
              onClick={() => onStartReview(items.map((item) => item.question))}
              className="btn btn-primary mt-4 w-full"
            >
              Xatolarni qayta ishlash
            </button>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              Savollar aralashtiriladi. Har bir to'g'ri javob savolni daftardan
              chiqaradi.
            </p>
          </section>

          <section className="mt-6" aria-labelledby="notebook-list-title">
            <h2 id="notebook-list-title" className="text-lg font-extrabold">
              Daftardagi savollar
            </h2>
            <ol className="mt-3 space-y-3">
              {items.map((item, index) => {
                const question = item.question;
                return (
                  <li key={String(question.id)} className="card p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/70">
                      <span className="font-extrabold text-bad">
                        #{index + 1}
                      </span>
                      <span className="min-w-0 break-words font-bold text-pen">
                        {topicOf(question)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{levelLabel(question.level)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{typeLabel(question.type)}</span>
                    </div>
                    <QuestionText
                      question={question}
                      compact
                      as="h3"
                      className="mt-2"
                    />
                    <p className="mt-2 text-sm text-ink/70">
                      Xato javoblar: {item.count} marta
                    </p>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}
    </Page>
  );
}
