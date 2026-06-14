import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User as UserIcon, Loader2 } from "lucide-react";
import { chatService } from "@/lib/api";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import ProtectedRoute from "@/components/ProtectedRoute";
import { subjectService } from "@/lib/api";


export const Route = createFileRoute("/assistant")({ component: () => <ProtectedRoute>
   <AppLayout>
      <Assistant />
   </AppLayout>
</ProtectedRoute> });

interface Msg {
  role: "user" | "ai";
  content: string;
  sources?: string[];
}

function Assistant() {
  const [subjects, setSubjects] = useState<string[]>([]);
  const [subject, setSubject] = useState("");

  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "ai",
      content:
        "Hi! I'm your AI Subject Assistant.\n\nI answer questions using your uploaded Notes, PPTs and Question Bank files. If a topic isn't available in your study material, I'll provide a brief general explanation and let you know."
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);

  const loadSubjects = async () => {
    try {
      const res = await subjectService.getSubjects();

      const subjectsList =
        res.data?.subjects || [];

      setSubjects(subjectsList);

      if (subjectsList.length > 0) {
        setSubject(subjectsList[0]);
      }
    } catch (error) {
      console.error(
        "Error fetching subjects:",
        error
      );
    }
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    loadSubjects();
  }, []);
  

  const send = async () => {
    if (!input.trim()) return;
    const q = input.trim();
    setMessages((m) => [...m, { role: "user", content: q }]);
    setInput("");
    setLoading(true);
    try {
      const res = await chatService.ask({ subject_name: subject, question: q });
      const answer = res.data?.answer || "I couldn't find an answer.";
      setMessages((m) => [...m, { role: "ai", content: answer, sources: res.data?.sources || [] }]);
    } catch {
      setMessages((m) => [...m, {
        role: "ai",
        content: `Here's a quick overview on **"${q}"**:\n\n- Demo mode is active (backend unreachable).\n- Connect the FastAPI backend at \`http://127.0.0.1:8000\` to get real AI answers.\n- Your sources will appear here once indexed.`,
        sources: ["notes.pdf", "syllabus.pdf"],
      }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-4xl flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">AI Subject Assistant</h1>
          <p className="text-sm text-muted-foreground">Grounded in your uploaded materials.</p>
        </div>
        <select
  value={subject}
  onChange={(e) => setSubject(e.target.value)}
  className="rounded-xl border border-border bg-card px-4 py-2 text-sm"
>
  {subjects.length === 0 ? (
    <option>Loading Subjects...</option>
  ) : (
    subjects.map((s) => (
      <option
        key={s}
        value={s}
      >
        {s}
      </option>
    ))
  )}
</select>
      </div>

      <div className="glass flex-1 space-y-4 overflow-y-auto rounded-2xl p-6 shadow-card">
        {messages.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
              m.role === "user" ? "bg-muted" : "bg-gradient-hero text-white"
            }`}>
              {m.role === "user" ? <UserIcon className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
              m.role === "user" ? "bg-gradient-hero text-white" : "bg-muted/50"
            }`}>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
              {m.sources && m.sources.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.sources.map((s) => (
                    <span key={s} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                      📎 {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-hero text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="rounded-2xl bg-muted/50 px-4 py-3 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="mt-4 flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    send();
  }
}}
          placeholder="Ask anything about your subject..."
          className="flex-1 rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
        <button
  onClick={send}
  disabled={loading || !subject}
  className="rounded-xl bg-gradient-hero px-5 font-semibold text-white shadow-glow disabled:opacity-60"
>
  <Send className="h-4 w-4" />
</button>
      </div>
    </div>
  );
}