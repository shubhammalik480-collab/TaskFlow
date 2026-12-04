import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CreateBoardModal from "../components/CreateBoardModal";
import API from "../api/axios";

import {
  FolderKanban,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  MoreHorizontal,
  ArrowUpRight,
  LogOut,
  Search,
} from "lucide-react";

function Dashboard({ user, onLogout }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const navigate = useNavigate();

  // Sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Projects state
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  // Task Search state
  const [taskResults, setTaskResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Dashboard Statistics
  const [dashboardStats, setDashboardStats] = useState({
    totalProjects: 0,
    teamMembers: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });

  const [boardStats, setBoardStats] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  // Fetch Boards and Dashboard Statistics
  useEffect(() => {
    const fetchBoards = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch Boards
        const response = await API.get("/boards");

        // Fetch Dashboard Statistics
        const statsResponse = await API.get("/dashboard/stats");

        // Store Statistics
        setDashboardStats(statsResponse.data.stats);

        const fetchedBoardStats =
          statsResponse.data.boardStats || [];

        setBoardStats(fetchedBoardStats);

        // Format Boards with Dynamic Progress
        const formattedBoards = response.data.boards.map((board) => {
          const currentBoardStats = fetchedBoardStats.find(
            (stat) =>
              stat.boardId.toString() === board._id.toString()
          );

          const progress = currentBoardStats?.progress || 0;

          return {
            id: board._id,
            name: board.title,
            description: board.description,
            progress,

            members: (board.members || []).map((member) =>
              member.name
                ? member.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()
                : "U"
            ),

            status: progress === 100 ? "Completed" : "In Progress",
          };
        });

        setProjects(formattedBoards);
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to fetch dashboard data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBoards();
  }, []);

  // Global Task Search
  useEffect(() => {
    const query = searchQuery.trim();

    if (!query) {
      setTaskResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    let isActive = true;

    const searchTimer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        setSearchError("");

        const response = await API.get(
          `/dashboard/search?q=${encodeURIComponent(query)}`
        );

        if (isActive) {
          setTaskResults(response.data.tasks || []);
        }
      } catch (err) {
        console.error("Task Search Error:", err);

        if (isActive) {
          setTaskResults([]);
          setSearchError(
            err.response?.data?.message ||
              "Unable to search tasks. Please try again."
          );
        }
      } finally {
        if (isActive) {
          setSearchLoading(false);
        }
      }
    }, 400);

    return () => {
      isActive = false;
      clearTimeout(searchTimer);
    };
  }, [searchQuery]);

  // Dashboard Statistics Cards
  const stats = [
    {
      title: "Total Projects",
      value: dashboardStats.totalProjects,
      icon: FolderKanban,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Team Members",
      value: dashboardStats.teamMembers,
      icon: Users,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Completed Tasks",
      value: dashboardStats.completedTasks,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pending Tasks",
      value: dashboardStats.pendingTasks,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  // Verify logged-in user's role
useEffect(() => {
  const checkAdminRole = async () => {
    try {
      const response = await API.get("/auth/profile");

      setIsAdmin(response.data.user?.role === "admin");
    } catch (error) {
      console.error("Role Verification Error:", error);
      setIsAdmin(false);
    }
  };

  checkAdminRole();
}, []);
  // Create New Board
  const handleCreateBoard = (board) => {
    const formattedBoard = {
      id: board._id,
      name: board.title,
      description: board.description,
      progress: 0,
      members: ["SM"],
      status: "In Progress",
    };

    setProjects((previousProjects) => [
      formattedBoard,
      ...previousProjects,
    ]);

    setDashboardStats((previousStats) => ({
      ...previousStats,
      totalProjects: previousStats.totalProjects + 1,
    }));
  };

  // Open Board
  const handleOpenBoard = (board) => {
    navigate(`/board/${board.id}`);
  };

  // Filter Projects
  const filteredProjects = projects.filter((project) => {
    const query = searchQuery.toLowerCase().trim();

    return (
      project.name.toLowerCase().includes(query) ||
      (project.description || "").toLowerCase().includes(query)
    );
  });

  // Open Task's Board
  const handleOpenTask = (task) => {
    const boardId =
      task.board?._id || task.board;

    if (boardId) {
      navigate(`/board/${boardId}`);
    }
  };
  const handleUpdateProject = async () => {
  try {
    const response = await API.put(
      `/boards/${editingProject.id}`,
      {
        title: editingProject.name,
        description: editingProject.description,
      }
    );

    setProjects((prev) =>
      prev.map((project) =>
        project.id === editingProject.id
          ? {
              ...project,
              name: response.data.board.title,
              description: response.data.board.description,
            }
          : project
      )
    );

    setEditingProject(null);
    alert("Project updated successfully!");
  } catch (error) {
    alert(
      error.response?.data?.message || "Unable to update project"
    );
  }
};
const handleDeleteProject = async () => {
  try {
    await API.delete(`/boards/${deletingProject.id}`);

    setProjects((prev) =>
      prev.filter(
        (project) => project.id !== deletingProject.id
      )
    );

    setDashboardStats((prev) => ({
      ...prev,
      totalProjects: Math.max(0, prev.totalProjects - 1),
    }));

    setDeletingProject(null);
    alert("Project deleted successfully!");
  } catch (error) {
    alert(
      error.response?.data?.message ||
        "Unable to delete project"
    );
  }
};

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transition-transform lg:static lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar
  isOpen={isSidebarOpen}
  onClose={() => setIsSidebarOpen(false)}
  onCreateClick={() => setIsModalOpen(true)}
  isAdmin={isAdmin}
/>
      </div>

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        {/* Navbar */}
        <Navbar
  user={user}
  onMenuClick={() => setIsSidebarOpen(true)}
  onSearchChange={setSearchQuery}
/>

        <div className="p-5 sm:p-8">

          {/* Welcome Section */}
          <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                Welcome back, {user?.name || "User"}! 👋
              </h1>

              <p className="mt-2 text-slate-500">
                Here's what's happening with your projects today.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">

              {/* Create Project */}
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white shadow-sm transition hover:bg-blue-700"
              >
                <Plus size={20} />
                Create Project
              </button>

              {/* Logout */}
              <button
                onClick={onLogout}
                className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-5 py-3 font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>

            </div>
          </section>

          {/* Statistics Cards */}
          <section className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">
                        {stat.title}
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-slate-800">
                        {stat.value}
                      </h2>
                    </div>

                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={24} />
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Projects Section */}
          <section id="boards-section">

            {/* Section Heading */}
            
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  My Projects
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage and track your ongoing projects.
                </p>
              </div>

              <button className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700">
                View All
                <ArrowUpRight size={17} />
              </button>
            </div>

            {/* Task Search Results */}
            {searchQuery.trim() && (
              <div className="mb-8">

                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-800">
                  <Search size={19} />
                  Matching Tasks
                </h3>

                {/* Searching */}
                {searchLoading && (
                  <p className="py-3 text-sm text-slate-500">
                    Searching tasks...
                  </p>
                )}

                {/* Search Error */}
                {searchError && (
                  <p className="py-3 text-sm text-red-600">
                    {searchError}
                  </p>
                )}

                {/* Task Results */}
                {!searchLoading &&
                  !searchError &&
                  taskResults.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                      {taskResults.map((task) => (
                        <button
                          key={task._id}
                          type="button"
                          onClick={() => handleOpenTask(task)}
                          className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-3">

                            <div>
                              <h4 className="font-semibold text-slate-800">
                                {task.title}
                              </h4>

                              <p className="mt-1 text-sm text-slate-500">
                                {task.description || "No description"}
                              </p>
                            </div>

                            <ArrowUpRight
                              size={18}
                              className="shrink-0 text-blue-600"
                            />
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">

                            <span className="rounded-md bg-blue-50 px-2 py-1 font-medium text-blue-600">
                              Project: {task.board?.title || "Unknown"}
                            </span>

                            <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">
                              {task.column?.title || "No Column"}
                            </span>

                          </div>
                        </button>
                      ))}

                    </div>
                  )}

                {/* No Task Found */}
                {!searchLoading &&
                  !searchError &&
                  taskResults.length === 0 && (
                    <p className="py-3 text-sm text-slate-500">
                      No matching tasks found.
                    </p>
                  )}

              </div>
            )}

            {/* Loading */}
            {loading && (
              <p className="py-8 text-center text-slate-500">
                Loading your boards...
              </p>
            )}

            {/* Error */}
            {error && (
              <div className="mb-5 rounded-lg bg-red-50 p-4 text-center text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Project Cards */}
            {!loading && !error && (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 2xl:grid-cols-3">

                {filteredProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => handleOpenBoard(project)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >

                    {/* Card Header */}
                    <div className="relative mb-4 flex items-start justify-between">
                      <div className="rounded-lg bg-blue-50 p-3">
                        <FolderKanban
                          className="text-blue-600"
                          size={23}
                        />
                      </div>

                      <div className="relative">
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      setActiveMenu((prev) =>
        prev === project.id ? null : project.id
      );
    }}
    aria-label={`More options for ${project.name}`}
    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
  >
    <MoreHorizontal size={22} />
  </button>

  {activeMenu === project.id && (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute right-0 top-9 z-[60] w-40 rounded-lg border border-slate-200 bg-white py-2 shadow-xl"
    >
      <button
        type="button"
        onClick={() => {
          setEditingProject(project);
          setActiveMenu(null);
        }}
        className="block w-full px-4 py-2 text-left text-sm hover:bg-slate-50"
      >
        Edit Project
      </button>

      <button
        type="button"
        onClick={() => {
          setDeletingProject(project);
          setActiveMenu(null);
        }}
        className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
      >
        Delete Project
      </button>
    </div>
  )}
</div>
</div>
                    

                    {/* Project Details */}
                    <h3 className="text-lg font-semibold text-slate-800">
                      {project.name}
                    </h3>

                    <p className="mt-2 min-h-10 text-sm leading-6 text-slate-500">
                      {project.description || "No description provided."}
                    </p>

                    {/* Progress */}
                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-600">
                        Progress
                      </span>

                      <span className="text-sm font-semibold text-slate-800">
                        {project.progress}%
                      </span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{
                          width: `${project.progress}%`,
                        }}
                      />
                    </div>

                    {/* Card Footer */}
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                      <div className="flex -space-x-2">
                        {(project.members || []).map((member, index) => (
                          <div
                            key={`${member}-${index}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-xs font-semibold text-slate-700"
                          >
                            {member}
                          </div>
                        ))}
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          project.status === "Completed"
                            ? "bg-green-50 text-green-600"
                            : "bg-blue-50 text-blue-600"
                        }`}
                      >
                        {project.status}
                      </span>

                    </div>

                  </div>
                ))}

              </div>
            )}

            {/* No Projects */}
            {!loading &&
              !error &&
              projects.length === 0 &&
              !searchQuery.trim() && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">

                  <FolderKanban
                    size={40}
                    className="mx-auto text-slate-400"
                  />

                  <h3 className="mt-4 font-semibold text-slate-700">
                    No projects yet
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Create your first board to get started.
                  </p>

                </div>
              )}

            {/* No Matching Projects */}
            {!loading &&
              !error &&
              searchQuery.trim() &&
              filteredProjects.length === 0 && (
                <p className="mt-5 rounded-lg bg-white p-5 text-center text-sm text-slate-500">
                  No matching projects found.
                </p>
              )}

          </section>
        </div>
      </main>
      {/* Edit Project Modal */}
{editingProject && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
      <h2 className="mb-5 text-xl font-bold text-slate-800">
        Edit Project
      </h2>

      <label className="mb-2 block text-sm font-medium">
        Project Name
      </label>

      <input
        type="text"
        value={editingProject.name}
        onChange={(e) =>
          setEditingProject({
            ...editingProject,
            name: e.target.value,
          })
        }
        className="mb-4 w-full rounded-lg border p-3 outline-none focus:border-blue-500"
      />

      <label className="mb-2 block text-sm font-medium">
        Description
      </label>

      <textarea
        value={editingProject.description || ""}
        onChange={(e) =>
          setEditingProject({
            ...editingProject,
            description: e.target.value,
          })
        }
        rows={4}
        className="mb-5 w-full rounded-lg border p-3 outline-none focus:border-blue-500"
      />

      <div className="flex justify-end gap-3">
        <button
          onClick={() => setEditingProject(null)}
          className="rounded-lg border px-4 py-2"
        >
          Cancel
        </button>

        <button
          onClick={handleUpdateProject}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Save Changes
        </button>
      </div>
    </div>
  </div>
)}
{/* Delete Project Confirmation Modal */}
{deletingProject && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
      <h2 className="text-xl font-bold text-slate-800">
        Delete Project?
      </h2>

      <p className="my-4 text-sm text-slate-600">
        Are you sure you want to delete{" "}
        <strong>{deletingProject.name}</strong>?
        This will permanently delete its columns and tasks.
      </p>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => setDeletingProject(null)}
          className="rounded-lg border px-4 py-2"
        >
          Cancel
        </button>

        <button
          onClick={handleDeleteProject}
          className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Delete Project
        </button>
      </div>
    </div>
  </div>
)}

      {/* Create Board Modal */}
      <CreateBoardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateBoard}
      />

    </div>
  );
}

export default Dashboard;
