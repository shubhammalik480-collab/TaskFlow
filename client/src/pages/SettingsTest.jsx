import { useEffect, useState } from "react";
import API from "../api/axios";

function SettingsTest() {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    API.get("/auth/profile")
      .then((res) => setProfile(res.data.user))
      .catch((err) => setMessage(err.response?.data?.message || "Profile fetch failed"));
  }, []);

  const testPreferences = async () => {
    try {
      const res = await API.patch("/auth/notification-preferences", {
        taskAssigned: true,
        taskUpdated: false,
        taskCompleted: true,
      });

      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || "Preference update failed");
    }
  };

  if (!profile) return <p className="p-8">{message || "Loading..."}</p>;

  return (
    <div className="max-w-xl p-8">
      <h1 className="mb-5 text-2xl font-bold">Settings API Test</h1>

      <p>Name: {profile.name}</p>
      <p>Email: {profile.email}</p>
      <p>Role: {profile.role}</p>

      <button
        onClick={testPreferences}
        className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-white"
      >
        Test Notification Preferences
      </button>

      {message && <p className="mt-4">{message}</p>}
    </div>
  );
}

export default SettingsTest;