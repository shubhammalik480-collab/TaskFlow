import { useEffect, useState } from "react";
import API from "../api/axios";

function Settings({ onUserUpdate }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    avatar: "",
  });

  const [preferences, setPreferences] = useState({
    taskAssigned: true,
    taskUpdated: true,
    taskCompleted: true,
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await API.get("/auth/profile");
      const user = response.data.user;

      setProfile(user);
      setForm({
        name: user.name || "",
        email: user.email || "",
        avatar: user.avatar || "",
      });

      setPreferences({
        taskAssigned: user.notificationPreferences?.taskAssigned ?? true,
        taskUpdated: user.notificationPreferences?.taskUpdated ?? true,
        taskCompleted: user.notificationPreferences?.taskCompleted ?? true,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await API.put("/auth/profile", form);
      setProfile(response.data.user);
      if (onUserUpdate) {
  onUserUpdate(response.data.user);
}
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Profile update failed");
    } finally {
      setSaving(false);
    }
  };

  const updatePreferences = async () => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await API.patch("/auth/notification-preferences", preferences);
      setMessage("Notification preferences saved!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    setSaving(true);

    try {
      const response = await API.patch("/auth/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setMessage(response.data.message || "Password changed successfully!");
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Password change failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 text-white p-8">Loading settings...</div>;
  }

  if (!profile) {
    return <div className="min-h-screen bg-slate-950 text-white p-8">{error || "Unable to load profile"}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-4xl mx-auto">

        <button
        onClick={() => window.location.href = "/"}
        className="mb-5 rounded-lg bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
      >
        ← Back to Dashboard
      </button>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-slate-400 mb-8">
          Manage your account and notification preferences.
        </p>

        {message && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-3 rounded-lg mb-5">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-5">
            {error}
          </div>
        )}

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-5">Profile Information</h2>

          <form onSubmit={updateProfile} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">Full Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2">Avatar Image URL</label>
              <input
                value={form.avatar}
                onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                placeholder="https://example.com/avatar.jpg"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-indigo-500"
              />
            </div>

            <button
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2.5 rounded-lg font-medium"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-5">Notification Preferences</h2>

          {[
            ["taskAssigned", "Task Assigned", "When someone assigns a task to you."],
            ["taskUpdated", "Task Updated", "When your assigned task is updated."],
            ["taskCompleted", "Task Completed", "When a task is completed."],
          ].map(([key, title, description]) => (
            <div key={key} className="flex items-center justify-between py-4 border-b border-slate-800 last:border-0">
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-sm text-slate-400">{description}</p>
              </div>

              <input
                type="checkbox"
                checked={preferences[key]}
                onChange={(e) =>
                  setPreferences({ ...preferences, [key]: e.target.checked })
                }
                className="h-5 w-5 accent-indigo-500"
              />
            </div>
          ))}

          <button
            onClick={updatePreferences}
            disabled={saving}
            className="mt-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2.5 rounded-lg font-medium"
          >
            Save Preferences
          </button>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-5">Change Password</h2>

          <form onSubmit={changePassword} className="space-y-4">
            {[
              ["currentPassword", "Current Password"],
              ["newPassword", "New Password"],
              ["confirmPassword", "Confirm New Password"],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="block text-sm text-slate-300 mb-2">{label}</label>
                <input
                  type="password"
                  value={passwords[key]}
                  onChange={(e) =>
                    setPasswords({ ...passwords, [key]: e.target.value })
                  }
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-indigo-500"
                  required
                />
              </div>
            ))}

            <button
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2.5 rounded-lg font-medium"
            >
              {saving ? "Updating..." : "Change Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Settings;