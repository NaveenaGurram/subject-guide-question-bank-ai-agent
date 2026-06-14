import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { Mail, Edit3, Save, LogOut } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import { profileService } from "@/lib/api";

export const Route = createFileRoute("/profile")({
  component: () => (
    <ProtectedRoute>
      <AppLayout>
        <Profile />
      </AppLayout>
    </ProtectedRoute>
  ),
});

function Profile() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(user?.full_name || "");

  if (!user) return null;

  const handleSave = async () => {
  try {
    await profileService.updateProfile(
      Number(user?.id),
      name
    );

    updateUser({
      full_name: name,
    });

    setEdit(false);

    toast.success(
      "Profile updated successfully"
    );
  } catch (error) {
    toast.error(
      "Failed to update profile"
    );
  }
};

  const handleLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Profile Header */}
      <div className="glass relative overflow-hidden rounded-3xl p-8 shadow-card">
        <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-hero opacity-20 blur-3xl" />

        <div className="relative flex flex-wrap items-center gap-6">

          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-hero text-3xl font-bold text-white shadow-glow">
            {user.full_name.charAt(0).toUpperCase()}
          </div>

          <div className="flex-1">

            {edit ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-4 py-2 text-2xl font-bold outline-none focus:border-primary"
              />
            ) : (
              <h1 className="text-3xl font-bold">
                {user.full_name}
              </h1>
            )}

            <div className="mt-3 flex items-center gap-2 text-muted-foreground">
              <Mail className="h-4 w-4" />
              <span>{user.email}</span>
            </div>

          </div>

          <div className="flex gap-2">

            {edit ? (
              <button
                onClick={handleSave}
                className="flex items-center gap-2 rounded-xl bg-gradient-hero px-4 py-2 text-sm font-semibold text-white shadow-glow"
              >
                <Save className="h-4 w-4" />
                Save
              </button>
            ) : (
              <button
                onClick={() => setEdit(true)}
                className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                <Edit3 className="h-4 w-4" />
                Edit
              </button>
            )}

            

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>

          </div>

        </div>
      </div>

      {/* Account Information */}
      <div className="glass rounded-3xl p-6 shadow-card">

        <h2 className="mb-5 text-xl font-semibold">
          Account Information
        </h2>

        <div className="space-y-5">

          <div>
            <p className="text-xs text-muted-foreground">
              Full Name
            </p>

            <p className="mt-1 font-medium">
              {user.full_name}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Email Address
            </p>

            <p className="mt-1 font-medium">
              {user.email}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Profile;