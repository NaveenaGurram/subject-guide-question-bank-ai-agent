import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useAuth } from "@/context/AuthContext";
import {
  BookOpen, FileText, ListChecks, TrendingUp, Upload, MessageSquare,
  Layers, CalendarDays, ArrowRight, Flame,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect, useState } from "react";
import { plannerService, uploadHistoryService } from "@/lib/api";
import { toast } from "sonner";
import { dashboardService } from "@/lib/api";

import { activityService } from "@/lib/api";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <ProtectedRoute>
      <AppLayout>
        <Dashboard />
      </AppLayout>
    </ProtectedRoute>
  ),
});

const actions = [
  { to: "/upload", title: "Upload Documents", icon: Upload, desc: "Add notes, PPTs, question banks" },
  { to: "/assistant", title: "Ask AI", icon: MessageSquare, desc: "Chat with your AI tutor" },
  { to: "/study-guide", title: "Generate Study Guide", icon: BookOpen, desc: "Unit-wise comprehensive guides" },
  { to: "/quiz", title: "Generate Quiz", icon: ListChecks, desc: "Practice with MCQs" },
  { to: "/flashcards", title: "Flashcards", icon: Layers, desc: "Spaced repetition cards" },
  { to: "/planner", title: "Study Planner", icon: CalendarDays, desc: "Personalized schedule" },
];

const activities = [
  { title: "Generated Study Guide", subject: "DBMS · Unit 3", time: "2h ago" },
  { title: "Completed Quiz", subject: "Operating Systems · Easy", time: "5h ago" },
  { title: "Uploaded PPT", subject: "Computer Networks", time: "Yesterday" },
  { title: "Reviewed Flashcards", subject: "Data Structures · Unit 2", time: "Yesterday" },
];

function Dashboard() {
  const { user } = useAuth();
  const [uploads, setUploads] = useState<any[]>([]);
  const [statsData, setStatsData] = useState({
  subjects: 0,
  documents: 0,
  quizzes_taken: 0,
  average_score: 0,
});

const [currentPlan, setCurrentPlan] = useState<any>(null);

const stats = [
  {
    label: "Subjects",
    value: statsData.subjects,
    icon: BookOpen,
    accent: "from-blue-500 to-cyan-500",
  },
  {
    label: "Documents",
    value: statsData.documents,
    icon: FileText,
    accent: "from-purple-500 to-pink-500",
  },
  {
    label: "Quizzes Taken",
    value: statsData.quizzes_taken,
    icon: ListChecks,
    accent: "from-cyan-500 to-blue-500",
  },
  {
    label: "Average Score",
    value: `${statsData.average_score}%`,
    icon: TrendingUp,
    accent: "from-emerald-500 to-cyan-500",
  },
];
const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
  if (!user) return;

  plannerService
  .getCurrentPlan(Number(user.id))
  .then((res) => {
    if (res.data.success) {
      setCurrentPlan(res.data);
    }
  })
  .catch(() => {
    setCurrentPlan(null);
  });

  uploadHistoryService
    .getUploads(Number(user.id))
    .then((res) => {
      setUploads(res.data);
    });

  dashboardService
    .getStats(Number(user.id))
    .then((res) => {
      setStatsData(res.data);
    });

    activityService
  .getRecent(Number(user.id))
  .then((res) => {
    setActivities(res.data);
  })
  .catch(console.error);

}, [user]);



const handleDelete = async (id: number) => {
  try {
    await uploadHistoryService.deleteUpload(id);

    setUploads((prev) =>
      prev.filter((file) => file.id !== id)
    );

    toast.success("File deleted successfully");
  } catch (error) {
    toast.error("Delete failed");
  }
};

  return (
    <div className="space-y-6">
      <div className="glass relative overflow-hidden rounded-3xl p-8 shadow-card">
        <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-hero opacity-20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-8">
          <div>
            <div className="text-sm text-muted-foreground">Welcome back,</div>
            <h1 className="mt-1 text-3xl font-bold">{user?.full_name} 👋</h1>
            <p className="mt-2 text-muted-foreground">Continue learning with your uploaded study materials and AI-powered tools.</p>
          </div>
          <div className="glass min-w-[450px] rounded-3xl p-8 shadow-card">
  <div className="flex items-center justify-between">
    <div>
      <h3 className="text-lg font-semibold">
        Study Planner
      </h3>

      {currentPlan ? (
  <>
    <p className="mt-1 text-sm text-muted-foreground">
      Current Plan: {currentPlan.subject_name}
    </p>

    <p className="text-xs text-muted-foreground">
      {currentPlan.completed}/{currentPlan.total} Tasks Completed
    </p>

    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
      <div
        className="h-full bg-gradient-hero transition-all"
        style={{
          width: `${
            currentPlan.total
              ? (currentPlan.completed /
                  currentPlan.total) *
                100
              : 0
          }%`,
        }}
      />
    </div>

    <p className="mt-2 text-xs text-muted-foreground">
      {Math.round(
        currentPlan.total
          ? (currentPlan.completed /
              currentPlan.total) *
              100
          : 0
      )}
      % Completed
    </p>

    
  </>
) : (
        <>
          <p className="mt-1 text-sm text-muted-foreground">
            No active study plan found.
          </p>
        </>
      )}
    </div>

    <Link
      to="/planner"
      className="rounded-xl bg-gradient-hero px-4 py-2 text-sm font-semibold text-white"
    >
      {currentPlan
        ? "Resume Plan"
        : "Create Plan"}
    </Link>
  </div>
</div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="glass rounded-2xl p-5 shadow-card">
              <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${s.accent} text-white`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
              <div className="text-2xl font-bold">{s.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        
        
        <div className="glass rounded-2xl p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
  <h3 className="font-semibold">
    Recent Activity
  </h3>

  <Link
    to="/activity"
    className="text-sm text-primary hover:underline"
  >
    View All →
  </Link>
</div>
          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No recent activity found.
            </p>
          ) : (
          <div className="space-y-3">
            
            {activities.slice(0,5).map((a) => (
              <div key={a.id} className="flex items-start gap-3 rounded-xl p-2 hover:bg-muted/50">
                <div className="mt-1 h-2 w-2 rounded-full bg-gradient-hero" />

  <div className="flex-1">
    <div className="text-sm font-medium">
  {a.title}
</div>

{a.subject && (
  <div className="text-xs text-muted-foreground">
    {a.subject} • Unit {a.unit}
  </div>
)}

{a.score !== undefined && (
  <div className="text-xs text-emerald-500">
    Score: {a.score}%
  </div>
)}

{a.date && (
  <div className="text-xs text-muted-foreground">
    {new Date(a.date).toLocaleString()}
  </div>
)}
  </div>
</div>
            ))}
          </div>
          )}
        </div>


            <div className="glass rounded-2xl p-6 shadow-card">
  <div className="mb-4 flex items-center justify-between">
  <h3 className="font-semibold">
    My Uploads
  </h3>

  <Link
    to="/alluploads"
    className="text-sm text-primary hover:underline"
  >
    View All →
  </Link>
</div>

  {uploads.length === 0 ? (
    <p className="text-sm text-muted-foreground">
      No files uploaded yet
    </p>
  ) : (
    <div className="space-y-3">
      {uploads.slice(0,3).map((file) => (
        <div
  key={file.id}
  className="rounded-xl border border-border p-4 hover:bg-muted/30"
>
  <div className="flex items-start justify-between">

    <div>
      <div className="font-medium">
        📄 {file.file_name}
      </div>

      <div className="mt-1 text-xs text-muted-foreground">
        {file.subject_name} • {file.document_type}
      </div>

      <div className="mt-1 text-xs text-muted-foreground">
        Uploaded {new Date(file.created_at).toLocaleDateString()}
      </div>
    </div>

    <div className="flex gap-2">

      <button
        onClick={() =>
          window.open(file.file_url, "_blank")
        }
        className="rounded-lg border px-3 py-1 text-xs"
      >
        View
      </button>

      <button
        onClick={() =>
          handleDelete(file.id)
        }
        className="rounded-lg bg-red-500 px-3 py-1 text-xs text-white"
      >
        Delete
      </button>

    </div>

  </div>
        </div>
      ))}
    </div>
  )}
</div>

      </div>

      <div>
        <h3 className="mb-4 text-lg font-semibold">Quick Actions</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map((a) => {
            const Icon = a.icon;
            return (
              <Link key={a.to} to={a.to} className="glass group flex items-center justify-between rounded-2xl p-5 shadow-card transition hover:shadow-glow">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-hero text-white shadow-glow">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold">{a.title}</div>
                    <div className="text-xs text-muted-foreground">{a.desc}</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}