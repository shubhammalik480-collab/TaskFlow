import { useEffect, useState } from "react";
import API from "../api/axios";

function AdminTest() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const testAdminAPIs = async () => {
      try {
        const [statsResponse, usersResponse] = await Promise.all([
          API.get("/admin/stats"),
          API.get("/admin/users"),
        ]);

        setStats(statsResponse.data.stats);
        setUsers(usersResponse.data.users || []);
      } catch (err) {
        console.error("Admin API Error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to access Admin APIs"
        );
      } finally {
        setLoading(false);
      }
    };

    testAdminAPIs();
  }, []);

  if (loading) return <p>Testing Admin APIs...</p>;

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Admin API Test</h1>

      <h2 className="mt-5 font-semibold">Statistics</h2>
      <pre>{JSON.stringify(stats, null, 2)}</pre>

      <h2 className="mt-5 font-semibold">Registered Users</h2>
      <pre>{JSON.stringify(users, null, 2)}</pre>
    </div>
  );
}

export default AdminTest;