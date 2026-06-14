import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Sparkles,
  BookOpen,
  MessageSquare,
  Brain,
  ListChecks,
  Layers,
  CalendarDays,
  BarChart3,
  ArrowRight,
  Play,
  Star,
  Check,
} from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudyGuide AI — AI-Powered Academic Learning Companion" },
      {
        name: "description",
        content:
          "Upload notes, PPTs, and question banks. Get AI-generated study guides, quizzes, flashcards, and personalized study plans.",
      },
      { property: "og:title", content: "StudyGuide AI — AI Academic Learning Companion" },
      {
        property: "og:description",
        content: "Learn smarter with AI tutoring, quizzes, flashcards, and analytics.",
      },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: BookOpen, title: "Subject Guide", desc: "Comprehensive guides built from your own materials." },
  { icon: MessageSquare, title: "Question Bank Assistant", desc: "Solve any question with verified explanations." },
  { icon: Brain, title: "AI Tutor", desc: "ChatGPT-style tutor grounded in your syllabus." },
  { icon: ListChecks, title: "Quiz Generator", desc: "MCQs at any difficulty, instant evaluation." },
  { icon: Layers, title: "Flashcards", desc: "Spaced-repetition cards auto-generated per unit." },
  { icon: CalendarDays, title: "Study Planner", desc: "Personalized daily and weekly schedules." },
  { icon: BarChart3, title: "Progress Analytics", desc: "Track weak spots, streaks, and improvement." },
];

const stats = [
  { value: "1,000+", label: "Questions Solved" },
  { value: "500+", label: "Study Guides Generated" },
  { value: "95%", label: "Learning Satisfaction" },
  { value: "24/7", label: "AI Availability" },
];

const testimonials = [
  { name: "Aisha P.", role: "CS Undergrad", quote: "Cut my exam prep time in half. The AI tutor actually cites my notes." },
  { name: "Rahul M.", role: "Engineering", quote: "Generated quizzes feel exam-grade. My scores jumped 22%." },
  { name: "Sneha K.", role: "Med Student", quote: "Flashcards + planner = my new favorite combo. Beautifully designed." },
];

const faqs = [
  { q: "What files can I upload?", a: "PDF, DOCX, PPTX, JPG and PNG — syllabi, notes, slides, and question banks." },
  { q: "Is my data private?", a: "Yes. Your materials are scoped to your account and never used to train external models." },
  { q: "Which AI powers StudyGuide AI?", a: "Multi-source RAG over your documents using Groq Llama 3.3 70B and HuggingFace embeddings." },
  { q: "Is there a free tier?", a: "Yes — you can try every feature with generous limits before upgrading." },
];

function Landing() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="w-auto max-w-7.5xl mx-auto flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-hero shadow-glow">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text">StudyGuide AI</span>
          </Link>
          <nav className="hidden gap-8 md:flex">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground">Features</a>
            <a href="#stats" className="text-sm text-muted-foreground hover:text-foreground">Impact</a>
            <a href="#testimonials" className="text-sm text-muted-foreground hover:text-foreground">Reviews</a>
            <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted">Sign in</Link>
            <Link to="/register" className="rounded-lg bg-gradient-hero px-4 py-2 text-sm font-semibold text-white shadow-glow">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-24 pt-20 sm:px-6">
        <div className="absolute inset-0 -z-10 bg-gradient-card opacity-60" />
        <div className="absolute left-1/2 top-0 -z-10 h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-gradient-hero opacity-20 blur-3xl" />
        <div className="mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-medium backdrop-blur-xl"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Powered by Groq Llama 3.3 70B & Multi-Source RAG
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl"
          >
            Your <span className="gradient-text">AI-Powered</span> Academic
            <br /> Learning Companion
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
          >
            Upload Notes, PPTs, Question Banks and Learn Smarter with AI — study guides,
            quizzes, flashcards, and personalized plans, instantly.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-hero px-6 py-3 font-semibold text-white shadow-glow transition hover:scale-105"
            >
              Get Started <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <button className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/60 px-6 py-3 font-semibold backdrop-blur-xl hover:bg-muted">
              <Play className="h-4 w-4" /> Watch Demo
            </button>
          </motion.div>
        </div>

        {/* Hero preview card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="glass mx-auto mt-16 max-w-5xl rounded-3xl p-2 shadow-glow"
        >
          <div className="rounded-2xl bg-gradient-card p-8">
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                { k: "Subjects", v: "12" },
                { k: "Quizzes Taken", v: "48" },
                { k: "Avg. Score", v: "87%" },
              ].map((c) => (
                <div key={c.k} className="glass rounded-2xl p-6">
                  <div className="text-sm text-muted-foreground">{c.k}</div>
                  <div className="mt-2 text-3xl font-bold gradient-text">{c.v}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Everything you need to <span className="gradient-text">master your subjects</span></h2>
            <p className="mt-4 text-muted-foreground">Seven AI-powered modules, one beautiful workspace.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="glass group rounded-2xl p-6 transition hover:shadow-glow"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-hero shadow-glow">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="glass grid gap-8 rounded-3xl p-10 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-4xl font-bold gradient-text">{s.value}</div>
                <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-center text-3xl font-bold sm:text-4xl">Loved by students worldwide</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="glass rounded-2xl p-6">
                <div className="mb-3 flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-sm">"{t.quote}"</p>
                <div className="mt-4">
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-12 text-center text-3xl font-bold sm:text-4xl">Frequently asked questions</h2>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div key={i} className="glass rounded-2xl">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between p-5 text-left font-medium"
                >
                  {f.q}
                  <Check className={`h-5 w-5 transition ${openFaq === i ? "rotate-90 text-primary" : "text-muted-foreground"}`} />
                </button>
                {openFaq === i && <div className="px-5 pb-5 text-sm text-muted-foreground">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-hero p-12 text-center text-white shadow-glow">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_50%)]" />
            <h2 className="relative text-3xl font-bold sm:text-4xl">Ready to learn smarter?</h2>
            <p className="relative mt-3 text-white/80">Join thousands of students using StudySage every day.</p>
            <Link
              to="/register"
              className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-primary hover:scale-105 transition"
            >
              Start free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>© 2026 StudyGuide AI. All rights reserved.</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
