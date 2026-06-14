import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, XCircle, Trophy, Loader2 } from "lucide-react";
import { quizService } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";


export const Route = createFileRoute("/quiz")({ component: () => <ProtectedRoute>
   <AppLayout>
      <Quiz />
   </AppLayout>
</ProtectedRoute> });

interface Question { question: string; options: string[]; answer: number; explanation: string }



function Quiz() {
  const [stage, setStage] = useState<"setup" | "playing" | "result">("setup");
  const [subject, setSubject] = useState("DBMS");
  const [unit, setUnit] = useState("3");
  const [difficulty, setDifficulty] = useState("medium");
  const [questions, setQuestions] = useState<Question[]>([]);
const [quizId, setQuizId] = useState("");
const [idx, setIdx] = useState(0);
const [answers, setAnswers] = useState<Record<number, number>>({});
const [time, setTime] = useState(0);
const [loading, setLoading] = useState(false);

const { user } = useAuth();
const [quizResult, setQuizResult] = useState<any>(null);

  useEffect(() => {
    if (stage !== "playing") return;
    const i = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(i);
  }, [stage]);

  const start = async () => {
  setLoading(true);

  try {
    const res = await quizService.generate({
      subject_name: subject,
      unit_name: unit,
      difficulty,
    });

    console.log("QUIZ RESPONSE:", res.data);

    if (res.data.error) {
      alert(res.data.error);
      return;
    }

    if (
      !res.data.questions ||
      !Array.isArray(res.data.questions)
    ) {
      alert("Quiz generation failed.");
      return;
    }

    const formattedQuestions = res.data.questions.map(
      (q: any) => ({
        question: q.question,
        options: [
          q.options?.A || "",
          q.options?.B || "",
          q.options?.C || "",
          q.options?.D || "",
        ],
        answer: ["A", "B", "C", "D"].indexOf(
          q.correct_answer
        ),
        explanation: q.explanation || "",
      })
    );

    if (formattedQuestions.length === 0) {
      alert("No questions generated.");
      return;
    }

    setQuestions(formattedQuestions);
    setQuizId(res.data.quiz_id);


    setStage("playing");
    setIdx(0);
    setAnswers({});
    setTime(0);

  } catch (err) {
    console.error(err);

    alert(
      "Unable to generate quiz. Check backend logs."
    );
  } finally {
    setLoading(false);
  }
};
  const submit = async () => {

  try {

    const studentAnswers = questions.map((q, i) => {

      const selected = answers[i];

      if (selected === undefined)
        return "Not Answered";

      return ["A", "B", "C", "D"][selected];

    });

    const res = await quizService.evaluate({
  user_id: Number(user?.id),
  quiz_id: quizId,
  student_answers: studentAnswers
});

    console.log("QUIZ RESULT:", res.data);

    setQuizResult(res.data);

    setStage("result");

  } catch (err) {

    console.error(err);

    alert("Failed to submit quiz");

  }

};

  const score = quizResult?.score || 0;

const pct = quizResult?.percentage || 0;

const performance =
  quizResult?.performance || "";

  if (stage === "setup") {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Quiz Generator</h1>
          <p className="mt-1 text-muted-foreground">Test your knowledge with AI-generated MCQs.</p>
        </div>
        <div className="glass space-y-4 rounded-2xl p-6 shadow-card">
          <Field label="Subject"><input value={subject} onChange={(e) => setSubject(e.target.value)} className={inp} /></Field>
          <Field label="Unit"><input value={unit} onChange={(e) => setUnit(e.target.value)} className={inp} /></Field>
          <Field label="Difficulty">
            <div className="grid grid-cols-3 gap-2">
              {["easy", "medium", "hard"].map((d) => (
                <button key={d} onClick={() => setDifficulty(d)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-medium capitalize ${difficulty === d ? "border-primary bg-gradient-hero text-white shadow-glow" : "border-border"}`}>
                  {d}
                </button>
              ))}
            </div>
          </Field>
          <button onClick={start} disabled={loading} className="w-full rounded-xl bg-gradient-hero py-3 font-semibold text-white shadow-glow disabled:opacity-60">
            {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Start Quiz"}
          </button>
        </div>
      </div>
    );
  }

  if (stage === "result") {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="glass rounded-2xl p-8 text-center shadow-glow">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-hero shadow-glow">
            <Trophy className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold">Quiz Complete!</h2>
          <div className="mt-2 text-5xl font-bold gradient-text">{pct}%</div>
          <p className="mt-1 text-muted-foreground">
  {score} of {quizResult?.total_questions || 0} correct
</p>

<p className="mt-2 font-semibold text-primary">
  {performance}
</p>
        </motion.div>
        <div className="space-y-3">
          {quizResult?.results?.map((r: any, i: number) => {
            const correct = r.result === "Correct";
const q = questions[i];
            return (
              <div key={i} className="glass rounded-2xl p-5 shadow-card">
                <div className="flex items-start gap-3">
                  {correct ? <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500" /> : <XCircle className="mt-0.5 h-5 w-5 text-destructive" />}
                  <div className="flex-1">
                    <div className="font-medium">{i + 1}. {q.question}</div>
                    <div className="mt-2 text-sm">
                      <span className="text-muted-foreground">Your answer: </span>
                      <span className={correct ? "text-emerald-500" : "text-destructive"}>{q.options[answers[i]] ?? "Skipped"}</span>
                    </div>
                    {!correct && <div className="text-sm"><span className="text-muted-foreground">Correct: </span><span className="text-emerald-500">{q.options[q.answer]}</span></div>}
                    <div className="mt-2 rounded-lg bg-muted/50 p-3 text-xs">{q.explanation}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <button onClick={() => setStage("setup")} className="w-full rounded-xl bg-gradient-hero py-3 font-semibold text-white shadow-glow">
          Try Another Quiz
        </button>
      </div>
    );
  }
if (stage === "playing" && questions.length === 0) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="glass rounded-2xl p-8 text-center shadow-card">
        <h2 className="text-2xl font-bold text-red-500">
          No Quiz Available
        </h2>

        <p className="mt-3 text-muted-foreground">
          Subject or Unit not found, or no study material has been uploaded.
        </p>

        <button
          onClick={() => setStage("setup")}
          className="mt-5 rounded-xl bg-gradient-hero px-5 py-2 text-white"
        >
          Go Back
        </button>
      </div>
    </div>
  );
}
  const q = questions[idx];

if (!q) {
  return (
    <div className="text-center mt-10">
      No questions available.
    </div>
  );
}
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">Question {idx + 1} of {questions.length}</div>
        <div className="flex items-center gap-2 rounded-full bg-card px-3 py-1 text-sm">
          <Clock className="h-4 w-4 text-primary" /> {String(Math.floor(time / 60)).padStart(2, "0")}:{String(time % 60).padStart(2, "0")}
        </div>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-gradient-hero transition-all" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          className="glass rounded-2xl p-6 shadow-card">
          <h3 className="text-lg font-semibold">{q.question}</h3>
          <div className="mt-5 space-y-2">
            {q.options.map((o, i) => {
              const selected = answers[idx] === i;
              return (
                <button key={i} onClick={() => setAnswers({ ...answers, [idx]: i })}
                  className={`flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                    selected ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
                  }`}>
                  <div className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-bold ${
                    selected ? "border-primary bg-primary text-white" : "border-border"
                  }`}>{String.fromCharCode(65 + i)}</div>
                  {o}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="flex justify-between">
        <button onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0}
          className="flex items-center gap-1 rounded-xl border border-border px-4 py-2.5 text-sm font-medium disabled:opacity-50">
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>
        {idx === questions.length - 1 ? (
          <button onClick={submit} className="rounded-xl bg-gradient-hero px-6 py-2.5 font-semibold text-white shadow-glow">Submit Quiz</button>
        ) : (
          <button onClick={() => setIdx(Math.min(questions.length - 1, idx + 1))}
            className="flex items-center gap-1 rounded-xl bg-gradient-hero px-4 py-2.5 text-sm font-semibold text-white shadow-glow">
            Next <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

const inp = "w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="mb-1.5 block text-sm font-medium">{label}</label>{children}</div>;
}