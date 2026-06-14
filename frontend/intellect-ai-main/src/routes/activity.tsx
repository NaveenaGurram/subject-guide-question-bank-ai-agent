import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { activityService } from "@/lib/api";
import { useEffect, useState } from "react";
import {
  Search,
  BookOpen,
  ListChecks,
  Upload,
  MessageSquare,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/activity")({
  component: () => (
    <ProtectedRoute>
      <AppLayout>
        <ActivityPage />
      </AppLayout>
    </ProtectedRoute>
  ),
});

function ActivityPage() {
  const { user } = useAuth();

  const [activities, setActivities] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;

    loadActivities();
  }, [user]);

  const loadActivities = async () => {
    try {
      const res = await activityService.getRecent(
        Number(user?.id)
      );

      setActivities(res.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load activities");
    }
  };

  const getIcon = (title: string) => {
    const text = title.toLowerCase();

    if (text.includes("quiz"))
      return <ListChecks className="h-5 w-5" />;

    if (text.includes("upload"))
      return <Upload className="h-5 w-5" />;

    if (text.includes("guide"))
      return <BookOpen className="h-5 w-5" />;

    if (text.includes("assistant"))
      return <MessageSquare className="h-5 w-5" />;

    return <CalendarDays className="h-5 w-5" />;
  };

  const filteredActivities = activities.filter((activity) =>
    [
      activity.title,
      activity.subject,
      activity.unit,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          Activity History
        </h1>

        <p className="mt-1 text-muted-foreground">
          View all your learning activities.
        </p>
      </div>

      <div className="glass rounded-2xl p-5 shadow-card">

        <div className="relative">

          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search activities..."
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 outline-none focus:border-primary"
          />

        </div>

      </div>

      {filteredActivities.length === 0 ? (

        <div className="glass rounded-2xl p-10 text-center shadow-card">

          <CalendarDays className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

          <p className="text-muted-foreground">
            No activity found
          </p>

        </div>

      ) : (

        <div className="space-y-4">

          {filteredActivities.map((activity) => (

            <div
              key={activity.id}
              className="glass rounded-2xl p-5 shadow-card"
            >

              <div className="flex items-start gap-4">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-hero text-white">
                  {getIcon(activity.title)}
                </div>

                <div className="flex-1">

                  <div className="font-semibold">
                    {activity.title}
                  </div>

                  {activity.subject && (
                    <div className="mt-1 text-sm text-muted-foreground">
                      {activity.subject}
                      {activity.unit &&
                        ` • Unit ${activity.unit}`}
                    </div>
                  )}

                  {activity.score !== undefined && (
                    <div className="mt-1 text-sm text-emerald-500">
                      Score: {activity.score}%
                    </div>
                  )}

                  {activity.date && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      {new Date(
                        activity.date
                      ).toLocaleString()}
                    </div>
                  )}

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}