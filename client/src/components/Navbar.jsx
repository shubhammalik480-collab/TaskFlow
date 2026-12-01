import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  Check,
  CheckCheck,
  Clock,
  X,
} from "lucide-react";

import API from "../api/axios";
import socket from "../socket";

function Navbar({ user, onMenuClick, onSearchChange }) {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");

  // Notification States
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const notificationRef = useRef(null);

  // Search Handler
  const handleSearch = (e) => {
    const value = e.target.value;

    setSearchQuery(value);

    if (onSearchChange) {
      onSearchChange(value);
    }
  };

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true);

      const [notificationResponse, countResponse] = await Promise.all([
        API.get("/notifications"),
        API.get("/notifications/unread-count"),
      ]);

      setNotifications(
        notificationResponse.data.notifications || []
      );

      setUnreadCount(countResponse.data.count || 0);
    } catch (error) {
      console.error("Fetch Notifications Error:", error);
    } finally {
      setNotificationLoading(false);
    }
  };

  // Fetch notifications and connect socket
  useEffect(() => {
    fetchNotifications();

    if (!socket.connected) {
      socket.connect();
    }

    const handleNewNotification = (notification) => {
      setNotifications((previous) => {
        if (
          previous.some(
            (item) => item._id === notification._id
          )
        ) {
          return previous;
        }

        return [notification, ...previous].slice(0, 50);
      });

      setUnreadCount((previous) => previous + 1);
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // Mark Single Notification as Read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await API.patch(
        `/notifications/${notificationId}/read`
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );
    } catch (error) {
      console.error("Mark Notification Read Error:", error);
    }
  };

  // Mark All Notifications as Read
  const handleMarkAllAsRead = async () => {
    try {
      await API.patch("/notifications/mark-all-read");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Mark All Read Error:", error);
    }
  };

  // Handle Notification Click
  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id);
    }

    setIsNotificationOpen(false);

    if (notification.board?._id) {
      navigate(`/board/${notification.board._id}`);
    }
  };

  return (
    <header className="relative z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">

      {/* Mobile Menu + Search */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={23} />
        </button>

        <div className="relative hidden sm:block">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={19}
          />

          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search projects and tasks..."
            className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4 sm:gap-6">

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>

          <button
            onClick={() =>
              setIsNotificationOpen((previous) => !previous)
            }
            className="relative rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
            aria-label="Notifications"
            aria-expanded={isNotificationOpen}
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {isNotificationOpen && (
            <div className="absolute right-0 top-12 z-50 w-[340px] max-w-[90vw] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">

              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 p-4">

                <div>
                  <h3 className="font-semibold text-slate-800">
                    Notifications
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <div className="flex items-center gap-2">

                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      <CheckCheck size={15} />
                      Mark all read
                    </button>
                  )}

                  <button
                    onClick={() => setIsNotificationOpen(false)}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
                    aria-label="Close notifications"
                  >
                    <X size={17} />
                  </button>

                </div>
              </div>

              {/* Notification List */}
              <div className="max-h-96 overflow-y-auto">

                {notificationLoading ? (
                  <p className="p-8 text-center text-sm text-slate-500">
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <div className="p-10 text-center">

                    <Bell
                      size={30}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-sm font-medium text-slate-600">
                      No notifications yet
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      You're all caught up!
                    </p>

                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification._id}
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                        !notification.isRead
                          ? "bg-blue-50/50"
                          : "bg-white"
                      }`}
                    >

                      {/* Icon */}
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                        {notification.type === "task_completed" ? (
                          <Check size={18} />
                        ) : (
                          <Clock size={18} />
                        )}
                      </div>

                      {/* Details */}
                      <div className="min-w-0 flex-1">

                        <p className="text-sm leading-5 text-slate-700">
                          {notification.message}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {notification.board?.title || "TaskFlow"}
                        </p>

                        <p className="mt-1 text-[11px] text-slate-400">
                          {new Date(
                            notification.createdAt
                          ).toLocaleString()}
                        </p>

                      </div>

                      {/* Unread Indicator */}
                      {!notification.isRead && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600"></span>
                      )}

                    </button>
                  ))
                )}

              </div>
            </div>
          )}

        </div>

       {/* Profile */}
<button
  onClick={() => navigate("/settings")}
  className="flex items-center gap-3"
  title="Open Settings"
>
  {user?.avatar ? (
    <img
      src={user.avatar}
      alt={user.name || "User"}
      className="h-10 w-10 rounded-full object-cover"
    />
  ) : (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
      {(user?.name || "U")
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()}
    </div>
  )}

  <div className="hidden text-left sm:block">
    <p className="text-sm font-semibold text-slate-800">
      {user?.name || "User"}
    </p>

    <p className="text-xs text-slate-500">
      {user?.role === "admin" ? "Workspace Admin" : "Workspace Member"}
    </p>
  </div>

  <ChevronDown
    size={17}
    className="hidden text-slate-400 sm:block"
  />
</button>

      </div>
    </header>
  );
}

export default Navbar;