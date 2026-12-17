import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getQuestions } from "./lib/api";
import { ALL, EXAM_SECONDS, keyOf, shuffle, topicOf } from "./lib/helpers";
import { recordCheck, recordExam, useStore } from "./lib/storage";
import {
  Brand,
  ErrorScreen,
  Footer,
  LoadingScreen,
  Page,
  SiteHeader,
} from "./components/ui";
import Home from "./components/Home";
import PracticeSession from "./components/Practice";
import ExamSession from "./components/Exam";
import ExamResult from "./components/ExamResult";
import Notebook from "./components/Notebook";
import Progress from "./components/Progress";
import Formulas from "./components/Formulas";

const CHROME_SCREENS = ["home", "notebook", "progress", "formulas"];

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [loadState, setLoadState] = useState("loading");
  const [loadError, setLoadError] = useState(null);
  const [loadKey, setLoadKey] = useState(0);

  const [screen, setScreen] = useState("home");
  const [session, setSession] = useState(null);
  const [exam, setExam] = useState(null);
  const [examResult, setExamResult] = useState(null);

  const [store, setStore] = useStore();
  const idRef = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoadState("loading");
    setLoadError(null);

    getQuestions(controller.signal)
      .then((data) => {
        setQuestions(data);
        setLoadState("ready");
      })
      .catch((error) => {
        if (error?.name === "AbortError") return;
        setLoadError(error);
        setLoadState("error");
      });

    return () => controller.abort();
  }, [loadKey]);

  const retryLoad = () => {
    setLoadState("loading");
    setLoadKey((key) => key + 1);
  };

  const openPage = useCallback((page) => {
    setScreen(page);
    setSession(null);
    setExam(null);
    setExamResult(null);
    window.scrollTo(0, 0);
  }, []);

  const goHome = useCallback(() => openPage("home"), [openPage]);

  const startSession = useCallback((mode, title, list) => {
    if (!list.length) return;
    idRef.current += 1;
    setSession({
      id: idRef.current,
      mode,
      title,
      list: shuffle(list),
    });
    setScreen("practice");
    window.scrollTo(0, 0);
  }, []);

  const startPractice = useCallback(
    (topic, level) => {
      const pool = questions.filter(
        (question) =>
          (topic === ALL || topicOf(question) === topic) &&
          (level === ALL || String(question.level ?? "") === String(level)),
      );
      const title = topic === ALL ? "Umumiy mashq" : topic;
      startSession("practice", title, pool);
    },
    [questions, startSession],
  );

  const startNotebookSession = useCallback(
    (list, title = "Xatolar daftari") => {
      startSession("notebook", title, list);
    },
    [startSession],
  );

  const startExam = useCallback(() => {
    if (!questions.length) return;
    const startedAt = Date.now();
    idRef.current += 1;
    setExam({
      id: idRef.current,
      list: shuffle(questions),
      startedAt,
      deadline: startedAt + EXAM_SECONDS * 1000,
    });
    setScreen("exam");
    window.scrollTo(0, 0);
  }, [questions]);

  const handleChecked = useCallback(
    (question, correct) => {
      setStore((previous) => recordCheck(previous, question, correct));
    },
    [setStore],
  );

  const handleGraded = useCallback(
    ({ data, list, startedAt, finishedAt }) => {
      const questionById = new Map(
        list.map((question) => [keyOf(question.id), question]),
      );
      const rawItems = Array.isArray(data?.items) ? data.items : [];
      const statsItems = rawItems.map((item) => {
        const question = questionById.get(keyOf(item.id));
        return {
          id: item.id,
          topic: topicOf(question ?? {}),
          correct: Boolean(item.correct),
        };
      });

      const numericTotal = Number(data?.total);
      const numericScore = Number(data?.score);
      const total =
        Number.isFinite(numericTotal) && numericTotal >= 0
          ? numericTotal
          : list.length;
      const score =
        Number.isFinite(numericScore) && numericScore >= 0
          ? Math.min(total, numericScore)
          : statsItems.filter((item) => item.correct).length;
      const durationSec = Math.max(
        0,
        Math.round((finishedAt - startedAt) / 1000),
      );

      setStore((previous) =>
        recordExam(previous, {
          items: statsItems,
          score,
          total,
          durationSec,
          date: finishedAt,
        }),
      );
      setExamResult({
        data,
        list,
        startedAt,
        finishedAt,
        durationSec,
        score,
        total,
      });
      setExam(null);
      setScreen("examResult");
      window.scrollTo(0, 0);
    },
    [setStore],
  );

  const notebookItems = useMemo(() => {
    const questionById = new Map(
      questions.map((question) => [keyOf(question.id), question]),
    );
    return Object.entries(store.notebook)
      .sort(
        (a, b) =>
          (b[1]?.addedAt ?? 0) - (a[1]?.addedAt ?? 0),
      )
      .map(([id, entry]) => ({
        question: questionById.get(id),
        count: entry?.count ?? 1,
        addedAt: entry?.addedAt ?? 0,
        lastAt: entry?.lastAt ?? 0,
      }))
      .filter((item) => item.question);
  }, [store.notebook, questions]);

  if (loadState !== "ready") {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-8 sm:py-14">
          <div className="mb-6">
            <Brand />
          </div>
          {loadState === "loading" ? (
            <LoadingScreen onRetry={retryLoad} />
          ) : (
            <ErrorScreen error={loadError} onRetry={retryLoad} />
          )}
        </main>
      </div>
    );
  }

  const showChrome = CHROME_SCREENS.includes(screen);

  return (
    <div className="flex min-h-screen flex-col">
      {showChrome && <SiteHeader active={screen} onNavigate={openPage} />}

      <main className="flex-1">
        {screen === "home" && (
          <Page>
            <Home
              questions={questions}
              store={store}
              onStartPractice={startPractice}
              onStartExam={startExam}
              onOpenProgress={() => openPage("progress")}
              onReload={retryLoad}
            />
          </Page>
        )}

        {screen === "notebook" && (
          <Notebook
            items={notebookItems}
            onStartReview={(list) => startNotebookSession(list, "Xatolar daftari")}
            onHome={goHome}
          />
        )}

        {screen === "progress" && (
          <Progress
            store={store}
            onStartPractice={startPractice}
            onStartExam={startExam}
          />
        )}

        {screen === "formulas" && <Formulas />}

        {screen === "practice" && session && (
          <PracticeSession
            key={session.id}
            session={session}
            onChecked={handleChecked}
            onRetry={(wrongQuestions) => {
              if (!wrongQuestions.length) return;
              startSession(
                session.mode === "notebook" ? "notebook" : "practice",
                "Xatolarni qayta ishlash",
                wrongQuestions,
              );
            }}
            onExit={() =>
              openPage(session.mode === "notebook" ? "notebook" : "home")
            }
            onOpenNotebook={() => openPage("notebook")}
          />
        )}

        {screen === "exam" && exam && (
          <ExamSession
            key={exam.id}
            exam={exam}
            onExit={goHome}
            onGraded={handleGraded}
          />
        )}

        {screen === "examResult" && examResult && (
          <ExamResult
            result={examResult}
            onRetryWrong={(wrongQuestions) =>
              startSession("notebook", "Xatolarni qayta ishlash", wrongQuestions)
            }
            onOpenNotebook={() => openPage("notebook")}
            onHome={goHome}
          />
        )}
      </main>

      {showChrome && <Footer />}
    </div>
  );
}
