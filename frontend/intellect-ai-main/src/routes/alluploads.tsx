import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { uploadHistoryService } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { Search, FileText, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/alluploads")({
  component: () => (
    <ProtectedRoute>
      <AppLayout>
        <AllUploads />
      </AppLayout>
    </ProtectedRoute>
  ),
});

function AllUploads() {
  const { user } = useAuth();

  const [uploads, setUploads] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;

    loadUploads();
  }, [user]);

  const loadUploads = async () => {
    try {
      const res = await uploadHistoryService.getUploads(
        Number(user?.id)
      );

      setUploads(res.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load uploads");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await uploadHistoryService.deleteUpload(id);

      setUploads((prev) =>
        prev.filter((file) => file.id !== id)
      );

      toast.success("File deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Delete failed");
    }
  };

  const filteredUploads = uploads.filter((file) =>
    [
      file.file_name,
      file.subject_name,
      file.document_type,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          My Uploads
        </h1>

        <p className="mt-1 text-muted-foreground">
          View, search and manage all uploaded study materials.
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
            placeholder="Search uploads..."
            className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 outline-none focus:border-primary"
          />

        </div>

      </div>

      {filteredUploads.length === 0 ? (

        <div className="glass rounded-2xl p-10 text-center shadow-card">

          <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

          <p className="text-muted-foreground">
            No uploads found
          </p>

        </div>

      ) : (

        <div className="grid gap-4">

          {filteredUploads.map((file) => (

            <div
              key={file.id}
              className="glass rounded-2xl p-5 shadow-card"
            >

              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                <div>

                  <div className="font-semibold text-lg">
                    📄 {file.file_name}
                  </div>

                  <div className="mt-1 text-sm text-muted-foreground">
                    {file.subject_name} • {file.document_type}
                  </div>

                  {file.created_at && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      Uploaded on{" "}
                      {new Date(
                        file.created_at
                      ).toLocaleDateString()}
                    </div>
                  )}

                </div>

                <div className="flex gap-2">

                  <button
                    onClick={() =>
                      window.open(
                        file.file_url,
                        "_blank"
                      )
                    }
                    className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm hover:bg-muted"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(file.id)
                    }
                    className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}
    </div>
  );
}