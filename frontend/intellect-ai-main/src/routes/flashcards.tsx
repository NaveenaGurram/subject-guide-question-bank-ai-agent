import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw, Loader2 } from "lucide-react";
import { flashcardService } from "@/lib/api";
import { motion } from "framer-motion";
import ProtectedRoute from "@/components/ProtectedRoute";

export const Route = createFileRoute("/flashcards")({ component: () => <ProtectedRoute>
   <AppLayout>
      <Flashcards />
   </AppLayout>
</ProtectedRoute> });

interface Card { front: string; back: string }



function Flashcards() {
  const [subject, setSubject] = useState("DBMS");
  const [unit, setUnit] = useState("3");
  const [cards, setCards] = useState<Card[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
  setLoading(true);

  try {
    const res = await flashcardService.generate({
      subject_name: subject,
      unit_name: unit,
    });

    console.log("FLASHCARD RESPONSE:", res.data);

    if (res.data.error) {
      alert(res.data.error);
      setCards([]);
      return;
    }

    setCards(res.data.cards || []);
  } catch (error) {
    console.error("Flashcard Error:", error);
    alert("Failed to generate flashcards");
    setCards([]);
  } finally {
    setLoading(false);
    setIdx(0);
    setFlipped(false);
  }
};

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Flashcards</h1>
        <p className="mt-1 text-muted-foreground">Spaced-repetition cards to lock in concepts.</p>
      </div>

      <div className="glass flex flex-wrap items-end gap-3 rounded-2xl p-5 shadow-card">
        <div className="flex-1 min-w-[160px]">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Subject</label>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary" />
        </div>
        <div className="w-32">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Unit</label>
          <input value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary" />
        </div>
        <button onClick={generate} disabled={loading} className="rounded-xl bg-gradient-hero px-6 py-2.5 font-semibold text-white shadow-glow disabled:opacity-60">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate Cards"}
        </button>
      </div>

        {cards.length === 0 && !loading && (
  <div className="glass rounded-2xl p-8 text-center shadow-card">
    <h2 className="text-xl font-bold">
      No Flashcards Generated
    </h2>

    <p className="mt-2 text-muted-foreground">
      Select a subject and unit, then click Generate Cards.
    </p>
  </div>
)}

      {cards.length > 0 && (
        <>
          <div className="text-center text-sm text-muted-foreground">Card {idx + 1} of {cards.length}</div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-gradient-hero transition-all" style={{ width: `${((idx + 1) / cards.length) * 100}%` }} />
          </div>
          <div className="perspective-1000 relative h-80" onClick={() => setFlipped(!flipped)} style={{ perspective: "1000px" }}>
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.6 }}
              className="relative h-full w-full cursor-pointer"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="glass absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-8 text-center shadow-glow"
                style={{ backfaceVisibility: "hidden" }}>
                <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Question</div>
                <div className="text-2xl font-semibold">{cards[idx].front}</div>
                <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><RotateCw className="h-3 w-3" /> Click to flip</div>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-gradient-hero p-8 text-center text-white shadow-glow"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                <div className="mb-2 text-xs uppercase tracking-wider opacity-80">Answer</div>
                <div className="text-xl">{cards[idx].back}</div>
              </div>
            </motion.div>
          </div>
          <div className="flex items-center justify-between">
            <button onClick={() => { setIdx(Math.max(0, idx - 1)); setFlipped(false); }} disabled={idx === 0}
              className="flex items-center gap-1 rounded-xl border border-border px-4 py-2.5 text-sm font-medium disabled:opacity-50">
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <button onClick={() => setFlipped(!flipped)} className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium">
              Flip
            </button>
            <button onClick={() => { setIdx(Math.min(cards.length - 1, idx + 1)); setFlipped(false); }} disabled={idx === cards.length - 1}
              className="flex items-center gap-1 rounded-xl bg-gradient-hero px-4 py-2.5 text-sm font-semibold text-white shadow-glow disabled:opacity-50">
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}