import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useState } from "react";
import { BookOpen, Download, Loader2 } from "lucide-react";
import { topicService } from "@/lib/api";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";

export const Route = createFileRoute("/study-guide")({ component: () => <ProtectedRoute>
   <AppLayout>
      <StudyGuide />
   </AppLayout>
</ProtectedRoute> });


function StudyGuide() {
  const [subject, setSubject] = useState("DBMS");
  const [unit, setUnit] = useState("3");
  const [loading, setLoading] = useState(false);
  const [topicsData, setTopicsData] = useState<any>(null);

const [searchTopic, setSearchTopic] = useState("");

const [topicDetails, setTopicDetails] = useState<any>(null);

const [loadingTopics, setLoadingTopics] = useState(false);
const [loadingDetails, setLoadingDetails] = useState(false);

  const loadTopics = async () => {
  setLoadingTopics(true);

  try {
    const res = await topicService.getTopics({
      subject_name: subject,
      unit_name: unit,
    });

    if (res.data.success === false) {
      toast.error(res.data.message);
      setTopicsData(null);
      return;
    }

    setTopicsData(res.data);

  } catch (error) {
    console.error(error);
    toast.error("Unable to load topics");
  } finally {
    setLoadingTopics(false);
  }
};

  const getTopicDetails = async () => {
  if (!searchTopic.trim()) return;

  setLoadingDetails(true);

  try {
    const res = await topicService.getTopicDetails({
      subject_name: subject,
      unit_name: unit,
      topic: searchTopic,
    });

    if (res.data.success === false) {
      toast.error(res.data.message);
      setTopicDetails(null);
      return;
    }

    setTopicDetails(res.data);
  } catch (error) {
    console.error(error);
    toast.error("Unable to load topic details");
  } finally {
    setLoadingDetails(false);
  }
};

  return (
  <div className="mx-auto max-w-5xl space-y-6">

    {/* Header */}
    <div>
      <h1 className="text-3xl font-bold">
        Study Guide
      </h1>

      <p className="mt-1 text-muted-foreground">
        Explore syllabus topics and study materials.
      </p>
    </div>

    {/* Subject + Unit Section */}
    <div className="glass rounded-2xl p-5 shadow-card">

      <div className="flex flex-wrap items-end gap-4">

        <div className="flex-1 min-w-[220px]">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Subject
          </label>

          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-border bg-card px-4 py-3"
          />
        </div>

        <div className="w-40">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Unit
          </label>

          <input
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full rounded-xl border border-border bg-card px-4 py-3"
          />
        </div>

        <button
  onClick={loadTopics}
  disabled={loadingTopics}
  className="rounded-xl bg-gradient-hero px-6 py-3 font-semibold text-white disabled:opacity-60"
>
  {loadingTopics ? (
    <Loader2 className="h-4 w-4 animate-spin" />
  ) : (
    "Show Syllabus"
  )}
</button>

      </div>

    </div>

    {/* Search Topic Section */}
    <div className="glass rounded-2xl p-5 shadow-card">

      <h3 className="mb-4 text-lg font-semibold">
        Search Topic
      </h3>

      <div className="flex gap-3">

        <input
          value={searchTopic}
          onChange={(e) => setSearchTopic(e.target.value)}
          placeholder="Search any topic from syllabus..."
          className="flex-1 rounded-xl border border-border bg-card px-4 py-3"
        />

        <button
  onClick={getTopicDetails}
  disabled={loadingDetails}
  className="rounded-xl bg-gradient-hero px-6 py-3 font-semibold text-white disabled:opacity-60"
>
  {loadingDetails ? (
    <Loader2 className="h-4 w-4 animate-spin" />
  ) : (
    "Search"
  )}
</button>

      </div>

    </div>

    {/* Syllabus Topics */}

    {topicsData && (
      <Section title={topicsData.unit_title}>

        {topicsData.topics?.map(
          (topic: any, index: number) => (
            <div
              key={index}
              className="mb-6"
            >
              <h4 className="mb-2 text-lg font-semibold text-primary">
                {topic.main_topic}
              </h4>

              <ul className="ml-6 list-disc space-y-2">

                {topic.sub_topics?.map(
                  (sub: string) => (
                    <li
                      key={sub}
                      className="cursor-pointer hover:text-primary"
                      onClick={() =>
                        setSearchTopic(sub)
                      }
                    >
                      {sub}
                    </li>
                  )
                )}

              </ul>
            </div>
          )
        )}

      </Section>
    )}

    {/* Topic Details */}

    {topicDetails && (
      <div className="space-y-4">

        <Section title={topicDetails.topic}>
          <p>{topicDetails.overview}</p>
        </Section>

        <Section title="Explanation">
          <p>{topicDetails.explanation}</p>
        </Section>

        <Section title="Keywords">
          <ListPills
            items={topicDetails.keywords || []}
          />
        </Section>

        <Section title="Key Points">
          <Bullets
            items={topicDetails.keyPoints || []}
          />
        </Section>

        <Section title="Examples">
          <Bullets
            items={topicDetails.examples || []}
          />
        </Section>

        <Section title="Conclusion">
          <p>{topicDetails.conclusion}</p>
        </Section>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium hover:bg-muted"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>

      </div>
    )}

    {!topicsData &&
      !topicDetails &&
      !loading && (
        <div className="glass flex flex-col items-center justify-center rounded-2xl p-16 text-center">
          <BookOpen className="mb-3 h-12 w-12 text-muted-foreground" />

          <p className="text-muted-foreground">
            Select a subject and unit, then click Show Syllabus.
          </p>
        </div>
      )}

  </div>
);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-6 shadow-card">
      <h3 className="mb-3 text-lg font-semibold gradient-text">{title}</h3>
      <div className="text-sm">{children}</div>
    </div>
  );
}
function ListPills({ items }: { items: string[] }) {
  return <div className="flex flex-wrap gap-2">{items.map((i) => <span key={i} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{i}</span>)}</div>;
}
function Bullets({ items }: { items: string[] }) {
  return <ul className="ml-5 list-disc space-y-1">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
}