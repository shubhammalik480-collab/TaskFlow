import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  LayoutDashboard,
  CheckSquare,
  Users,
  Bell,
  HelpCircle,
  Mail,
  ChevronRight,
} from "lucide-react";

function Help() {
  const navigate = useNavigate();

  const sections = [
    {
      icon: LayoutDashboard,
      title: "Getting Started",
      description: "Learn how to get started with TaskFlow.",
      points: [
        "Login to your TaskFlow account.",
        "Open Dashboard to view your projects.",
        "Click Create Project to create a new board.",
      ],
    },
    {
      icon: CheckSquare,
      title: "Task Management",
      description: "Create and manage your daily tasks.",
      points: [
        "Create tasks inside your project boards.",
        "Edit task title, description and priority.",
        "Drag and drop tasks between columns.",
        "Assign tasks to team members.",
      ],
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Collaborate with your team members.",
      points: [
        "Add members to your boards using their email.",
        "Assign tasks to board members.",
        "See real-time updates when team members make changes.",
      ],
    },
    {
      icon: Bell,
      title: "Notifications",
      description: "Stay updated with project activities.",
      points: [
        "Receive task assignment notifications.",
        "Get updates about assigned tasks.",
        "Manage notification preferences from Settings.",
      ],
    },
    {
      icon: BookOpen,
      title: "Account Settings",
      description: "Manage your personal account.",
      points: [
        "Update your name and email.",
        "Change your profile picture using an image URL.",
        "Change your account password.",
        "Enable or disable notification preferences.",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-5xl">

        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="mb-10">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
            <HelpCircle size={30} />
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            Help & Support
          </h1>

          <p className="mt-3 text-slate-400">
            Everything you need to know about using TaskFlow.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((section, index) => {
            const Icon = section.icon;

            return (
              <div
                key={index}
                className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500/50"
              >
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-lg bg-indigo-500/15 p-3 text-indigo-400">
                    <Icon size={23} />
                  </div>

                  <h2 className="text-lg font-semibold">
                    {section.title}
                  </h2>
                </div>

                <p className="mb-4 text-sm text-slate-400">
                  {section.description}
                </p>

                <ul className="space-y-3">
                  {section.points.map((point, pointIndex) => (
                    <li
                      key={pointIndex}
                      className="flex items-start gap-2 text-sm text-slate-300"
                    >
                      <ChevronRight
                        size={17}
                        className="mt-0.5 shrink-0 text-indigo-400"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center gap-3">
            <Mail className="text-indigo-400" size={24} />
            <h2 className="text-xl font-semibold">Need More Help?</h2>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            For assistance with TaskFlow, contact your project administrator.
          </p>
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          TaskFlow Help Center
        </p>

      </div>
    </div>
  );
}

export default Help;