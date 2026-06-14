import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from "recharts";
import { Flame, TrendingUp, Clock, Award } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect, useState } from "react";
import { progressService } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";


export const Route = createFileRoute("/progress")({ component: () => <ProtectedRoute>
   <AppLayout>
      <Progress />
   </AppLayout>
</ProtectedRoute> });

const quizPerf = [
  { subject: "DBMS", score: 88 }, { subject: "OS", score: 76 },
  { subject: "CN", score: 82 }, { subject: "DS", score: 91 }, { subject: "Web", score: 70 },
];
const topics = [
  { name: "Strong", value: 12, color: "oklch(0.65 0.18 160)" },
  { name: "Average", value: 8, color: "oklch(0.7 0.18 80)" },
  { name: "Weak", value: 5, color: "oklch(0.65 0.22 27)" },
];
const trend = [
  { w: "W1", score: 62 }, { w: "W2", score: 70 }, { w: "W3", score: 74 },
  { w: "W4", score: 81 }, { w: "W5", score: 85 }, { w: "W6", score: 88 },
];

function Progress() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<any>(null);

  const fetchProgress = async () => {

    if (!user) return;

    try {

      const res = await progressService.fetch(
        Number(user.id)
      );

      console.log(
        "PROGRESS DATA:",
        res.data
      );

      setProgress(res.data);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {

    if (user) {
      fetchProgress();
    }

  }, [user]);


  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        Loading Progress...
      </div>
    );
  }

  if (!progress || progress.total_attempts === 0) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold">
          No Quiz Attempts Yet
        </h2>

        <p className="mt-3 text-muted-foreground">
          Complete a quiz to view progress analytics.
        </p>
      </div>
    );
  }

  const quizPerf = Object.entries(
    progress.subject_wise_progress || {}
  ).map(([subject, value]: any) => ({
    subject,
    score: value.average_percentage,
  }));

  const topics = [
    {
      name: "Strong",
      value: progress.strong_units.length,
      color: "oklch(0.65 0.18 160)",
    },
    {
      name: "Weak",
      value: progress.weak_units.length,
      color: "oklch(0.65 0.22 27)",
    },
  ];

  const trend = (progress.quiz_history||[]).map(
    (q: any, index: number) => ({
      w: `Q${index + 1}`,
      score: q.percentage,
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          Progress Analytics
        </h1>

        <p className="mt-1 text-muted-foreground">
          A clear picture of where you stand and where to focus.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          icon={TrendingUp}
          label="Overall Score"
          value={`${progress.overall_progress}%`}
          accent="from-blue-500 to-cyan-500"
        />

        <Kpi
          icon={Award}
          label="Quiz Attempts"
          value={progress.total_attempts}
          accent="from-emerald-500 to-cyan-500"
        />

        <Kpi
          icon={Flame}
          label="Strong Units"
          value={progress.strong_units.length}
          accent="from-orange-500 to-pink-500"
        />

        <Kpi
          icon={Clock}
          label="Weak Units"
          value={progress.weak_units.length}
          accent="from-purple-500 to-blue-500"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Quiz Performance by Subject">
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={quizPerf}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  opacity={0.15}
                />
                <XAxis dataKey="subject" />
                <YAxis />
                <Tooltip />
                <Bar
                  dataKey="score"
                  fill="oklch(0.6 0.22 280)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Topic Mastery">
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={topics}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                >
                  {topics.map((t) => (
                    <Cell
                      key={t.name}
                      fill={t.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Quiz Improvement Trend">
        <div className="h-72">
          <ResponsiveContainer>
            <LineChart data={trend}>
              <CartesianGrid
                strokeDasharray="3 3"
                opacity={0.15}
              />
              <XAxis dataKey="w" />
              <YAxis />
              <Tooltip />

              <Line
                type="monotone"
                dataKey="score"
                stroke="oklch(0.6 0.22 280)"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Weak Units">
          <ul className="space-y-2 text-sm">
            {(progress.weak_units||[]).map(
              (unit: string) => (
                <li
                  key={unit}
                  className="flex items-center justify-between rounded-xl bg-destructive/5 px-4 py-2"
                >
                  <span>{unit}</span>

                  <span className="text-xs text-destructive">
                    Needs review
                  </span>
                </li>
              )
            )}
          </ul>
        </Card>

        <Card title="Strong Units">
          <ul className="space-y-2 text-sm">
            {(progress.strong_units||[]).map(
              (unit: string) => (
                <li
                  key={unit}
                  className="flex items-center justify-between rounded-xl bg-emerald-500/5 px-4 py-2"
                >
                  <span>{unit}</span>

                  <span className="text-xs text-emerald-500">
                    Mastered
                  </span>
                </li>
              )
            )}
          </ul>
        </Card>
      </div>

      <Card title="Recommendations">
        <ul className="space-y-2">
          {(progress.recommendations||[]).map(
            (rec: string, index: number) => (
              <li key={index}>
                • {rec}
              </li>
            )
          )}
        </ul>
      </Card>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, accent }: any) {
  return (
    <div className="glass rounded-2xl p-5 shadow-card">
      <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-6 shadow-card">
      <h3 className="mb-4 font-semibold">{title}</h3>
      {children}
    </div>
  );
}