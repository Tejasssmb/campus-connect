import React from "react";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState, useRef } from "react";
import { getNotificationsAPI } from "../services/requestService";
import { markNotificationsReadAPI } from "../services/requestService";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
function Layout({ children }) {
 const { user, logout, token } = useAuth();

const [notifications, setNotifications] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);
const [showDropdown, setShowDropdown] = useState(false);
const dropdownRef = useRef(null);
const navigate = useNavigate();
const socketRef = useRef(null);
useEffect(() => {
  const fetchNotifications = async () => {
    if (!token) return;

    const data = await getNotificationsAPI(token);
    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
  };

  fetchNotifications();
}, [token]);
useEffect(() => {
  const handleClickOutside = (event) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target)
    ) {
      setShowDropdown(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);
useEffect(() => {
  if (!token || !user?._id) return;

  const socket = io("http://localhost:5000");

  socket.emit("register", user._id);

  socket.on("newNotification", (notification) => {
    console.log("🔥 Real-time notification:", notification);
    setNotifications((prev) => [notification, ...prev]);
    setUnreadCount((prev) => prev + 1);
  });

  return () => {
    socket.disconnect();
  };

}, [token, user?._id]);   // 🔥 IMPORTANT: use user._id only
 const getTimeAgo = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diff = Math.floor((now - past) / 1000);

  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};
  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <header className="bg-gray-900 text-white px-8 py-4 flex justify-between items-center shadow-md">
        <h2 className="text-xl font-semibold tracking-wide">
          Campus Connect
        </h2>

        <div className="flex items-center gap-4">
         <div className="relative" ref={dropdownRef}>
  <button
   onClick={async () => {
  setShowDropdown(!showDropdown);

  if (!showDropdown && unreadCount > 0) {
    await markNotificationsReadAPI(token);
    setUnreadCount(0);

    setNotifications(prev =>
      prev.map(n => ({ ...n, isRead: true }))
    );
  }
}}
    className="relative text-xl"
  >
    🔔
    {unreadCount > 0 && (
      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
        {unreadCount}
      </span>
    )}
  </button>

  {showDropdown && (
    <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg border border-gray-200 z-50">
      <div className="p-3 border-b font-semibold text-gray-700">
        Notifications
      </div>

      {notifications.length === 0 ? (
        <div className="p-4 text-sm text-gray-500">
          No notifications
        </div>
      ) : (
        notifications.map((n, index) => {
  const timeAgo = getTimeAgo(n.createdAt);

  return (
    <div
      key={index}
   onClick={() => {
  navigate(`/dashboard?open=${n.relatedRequest}`);
  setShowDropdown(false);
}}
      className={`p-3 text-sm border-b hover:bg-gray-100 cursor-pointer ${
        !n.isRead
          ? "bg-blue-50 text-gray-900 font-medium"
          : "text-gray-700"
      }`}
    >
      <div>{n.message}</div>
      <div className="text-xs text-gray-400 mt-1">
        {timeAgo}
      </div>
    </div>
  );
})
      )}
    </div>
  )}
</div>
          {user && (
            <span className="text-sm text-gray-300">
              Welcome, <span className="font-medium text-white">{user.name}</span>
            </span>
          )}

          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 transition px-4 py-2 rounded-md text-sm font-medium"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-10">
        {children}
      </main>
    </div>
  );
}

export default Layout;