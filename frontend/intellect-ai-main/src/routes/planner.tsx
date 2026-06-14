import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useState,useEffect } from "react";
import { Check, CalendarDays, Loader2 } from "lucide-react";
import { plannerService } from "@/lib/api";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";


export const Route = createFileRoute("/planner")({ component: () => <ProtectedRoute>
   <AppLayout>
      <Planner />
   </AppLayout>
</ProtectedRoute> });

interface Task { day: string; title: string; topics: string[]; duration: string }


function Planner() {
  const [subject, setSubject] = useState("DBMS");
const [totalUnits, setTotalUnits] = useState(5);
const [daysLeft, setDaysLeft] = useState(10);
const [hoursPerDay, setHoursPerDay] = useState(2);

const [tasks, setTasks] = useState<Task[]>([]);
const [done, setDone] = useState<Record<number, boolean>>({});
const [loading, setLoading] = useState(false);
const { user } = useAuth();

  const generate = async () => {
  setLoading(true);

  try {
    const res = await plannerService.generate({
      user_id: Number(user?.id),
      subject_name: subject,
      total_units: totalUnits,
      days_left: daysLeft,
      hours_per_day: hoursPerDay,
    });

    setTasks(res.data?.tasks || []);
    setDone({});
  } catch (error) {
    console.error("Failed to generate plan:", error);
  } finally {
    setLoading(false);
  }
};
const loadCurrentPlan = async () => {
  if (!user) return;

  try {
    const res = await plannerService.getCurrentPlan(
      Number(user.id)
    );

    if (res.data.success) {
      setTasks(res.data.tasks || []);
      setDone(res.data.progress || {});
    }
  } catch (error) {
    console.error(error);
  }
};
useEffect(() => {
  if (user) {
    loadCurrentPlan();
  }
}, [user]);
  const completed = Object.values(done).filter(Boolean).length;
  const pct =
  tasks.length > 0
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const deletePlan = async () => {
  if (!user) return;

  const confirmed = window.confirm(
    "Are you sure you want to delete this study plan?"
  );

  if (!confirmed) return;

  try {
    await plannerService.deletePlan(
      Number(user.id)
    );

    setTasks([]);
    setDone({});

    alert("Study plan deleted successfully");
  } catch (error) {
    console.error(error);
  }
};

  return (

    <div className="mx-auto max-w-5xl space-y-6">

      <div>
        <h1 className="text-3xl font-bold">Study Planner</h1>
        <p className="mt-1 text-muted-foreground">A personalized weekly schedule, ready to follow.</p>
      </div>

      <div className="glass rounded-2xl p-5 shadow-card">
  <div className="grid gap-4 md:grid-cols-4">

    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        Subject
      </label>

      <input
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        className="w-full rounded-xl border border-border bg-card px-4 py-2.5"
      />
    </div>

    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        Total Units
      </label>

      <input
        type="number"
        value={totalUnits}
        onChange={(e) =>
          setTotalUnits(Number(e.target.value))
        }
        className="w-full rounded-xl border border-border bg-card px-4 py-2.5"
      />
    </div>


    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        Days Left
      </label>

      <input
        type="number"
        value={daysLeft}
        onChange={(e) =>
          setDaysLeft(Number(e.target.value))
        }
        className="w-full rounded-xl border border-border bg-card px-4 py-2.5"
      />
    </div>


    <div>

      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        Hours Per Day
      </label>

      <input
        type="number"
        value={hoursPerDay}
        onChange={(e) =>
          setHoursPerDay(Number(e.target.value))
        }
        className="w-full rounded-xl border border-border bg-card px-4 py-2.5"
      />
    </div>


  </div>


  

    <div className="mt-4 flex gap-3">
  <button
    onClick={generate}
    disabled={loading}
    className="rounded-xl bg-gradient-hero px-6 py-2.5 font-semibold text-white"
  >
    {loading ? (
      <Loader2 className="h-4 w-4 animate-spin" />
    ) : (
      "Generate Plan"
    )}
  </button>
  <button
    onClick={deletePlan}
    className="rounded-xl bg-red-500 px-6 py-2.5 font-semibold text-white hover:bg-red-600"
  >
    Delete Plan
  </button>
</div>

</div>


      <div className="glass rounded-2xl p-5 shadow-card">
  <div className="mb-2 flex justify-between text-sm">
    <span className="font-medium">
      Study Progress
    </span>

    <span className="text-muted-foreground">
      {completed} / {tasks.length} Tasks ({pct}%)
    </span>
  </div>


  <div className="h-2 overflow-hidden rounded-full bg-muted">
    <div
      className="h-full bg-gradient-hero transition-all"
      style={{ width: `${pct}%` }}
    />
  </div>

</div>


<div className="grid gap-4 md:grid-cols-2">



  {tasks.map((task, index) => (

    <div
      key={index}
      className="glass rounded-2xl p-5 shadow-card"
    >

      <div className="mb-3 flex items-center gap-2">

        <CalendarDays className="h-5 w-5 text-primary" />

        <h3 className="font-semibold">
          {task.day}
        </h3>

      </div>


      <button
        onClick={async() =>{
          const updated = {
            ...done,
            [index]: !done[index],
          };
          setDone(updated);
          await plannerService.updateProgress(
            Number(user?.id),
            updated
          );
          }}

        className={`w-full rounded-xl border p-4 text-left transition ${
          done[index]
            ? "border-green-500 bg-green-500/10"
            : "border-border hover:bg-muted/50"
        }`}
      >

        <div className="flex items-start gap-3">

          <div
            className={`mt-1 flex h-5 w-5 items-center justify-center rounded border ${
              done[index]
                ? "bg-green-500 text-white border-green-500"
                : "border-border"
            }`}
          >
            {done[index] && (
              <Check className="h-3 w-3" />
            )}
          </div>


          <div className="flex-1">

            <div
              className={`font-semibold ${
                done[index]
                  ? "line-through opacity-60"
                  : ""
              }`}
            >
              {task.title}
            </div>


            <div className="mt-1 text-sm text-muted-foreground">
              <ul className="list-disc ml-5 text-sm text-muted-foreground space-y-1">
                {task.topics?.map((topic, idx) => (
                  <li key={idx}>{topic}</li>
                ))}
              </ul>
            </div>

            <div className="mt-2 text-xs text-primary">
              Duration: {task.duration}
            </div>


          </div>
        </div>

      </button>


    </div>

    

  ))}

</div>
</div>
  );


}