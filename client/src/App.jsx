import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import BoardView from "./pages/BoardView";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import Settings from "./pages/Settings";
import Help from "./pages/Help";
import API from "./api/axios";

function AppContent() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("taskflow_user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("taskflow_user");
      return null;
    }
  });

  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  // Verify actual user role from backend
  useEffect(() => {
    let isMounted = true;

    const verifyRole = async () => {
      if (!user) {
        setIsAdmin(false);
        setCheckingRole(false);
        return;
      }

      setCheckingRole(true);

      try {
        const response = await API.get("/auth/profile");

        if (isMounted) {
          const actualUser = response.data.user;

          setIsAdmin(actualUser?.role === "admin");

          // Keep local user data synchronized
          const updatedUser = {
            ...user,
            ...actualUser,
          };

          localStorage.setItem(
            "taskflow_user",
            JSON.stringify(updatedUser)
          );

          setUser(updatedUser);
        }
      } catch (error) {
        console.error("Role Verification Error:", error);

        if (isMounted) {
          setIsAdmin(false);
        }
      } finally {
        if (isMounted) {
          setCheckingRole(false);
        }
      }
    };

    verifyRole();

    return () => {
      isMounted = false;
    };
  }, [user?._id]);

  const handleLogin = (userData) => {
    localStorage.setItem("taskflow_user", JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("taskflow_user");
    setUser(null);
    setIsAdmin(false);
  };

  const handleProfileUpdate = (updatedUser) => {
    const newUser = {
      ...user,
      ...updatedUser,
    };

    localStorage.setItem("taskflow_user", JSON.stringify(newUser));
    setUser(newUser);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (checkingRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Verifying your account...
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={<Dashboard user={user} onLogout={handleLogout} />}
      />

      <Route
        path="/admin"
        element={
          isAdmin ? (
            <AdminDashboard />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/board/:boardId"
        element={<BoardView />}
      />

      <Route
        path="/settings"
        element={<Settings onUserUpdate={handleProfileUpdate} />}
      />

      <Route
        path="/help"
        element={<Help />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;