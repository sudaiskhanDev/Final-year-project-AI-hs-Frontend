
"use client";

import { useCallback, useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const NOTIFICATIONS_API = `${API_BASE_URL}/api/dashboards/candidate/notifications/`;

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedNotification, setSelectedNotification] = useState(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("accessToken");
  };

  const apiRequest = async (url, options = {}) => {
    const token = getToken();

    if (!token) {
      throw new Error("Authentication required. Please login again.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || result.detail || "Something went wrong."
      );
    }

    return result;
  };

  // ---------- FETCH NOTIFICATIONS ----------
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [notificationResult, countResult] = await Promise.all([
        apiRequest(NOTIFICATIONS_API),
        apiRequest(`${NOTIFICATIONS_API}unread-count/`),
      ]);

      setNotifications(notificationResult.data || []);
      setUnreadCount(countResult.data?.unread_count || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // ---------- FETCH SINGLE NOTIFICATION ----------
  const openNotification = async (notificationId) => {
    try {
      setError("");
      setSuccess("");

      const result = await apiRequest(
        `${NOTIFICATIONS_API}${notificationId}/`
      );

      setSelectedNotification(result.data);
    } catch (err) {
      setError(err.message);
    }
  };

  // ---------- MARK READ / UNREAD ----------
  const toggleReadStatus = async (notification) => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const newStatus = !notification.is_read;

      await apiRequest(
        `${NOTIFICATIONS_API}${notification.notification_id}/update/`,
        {
          method: "PATCH",
          body: JSON.stringify({ is_read: newStatus }),
        }
      );

      setNotifications((previous) =>
        previous.map((item) =>
          item.notification_id === notification.notification_id
            ? { ...item, is_read: newStatus }
            : item
        )
      );

      setSelectedNotification((previous) =>
        previous?.notification_id === notification.notification_id
          ? { ...previous, is_read: newStatus }
          : previous
      );

      setUnreadCount((previous) =>
        Math.max(0, previous + (newStatus ? -1 : 1))
      );

      setSuccess(
        newStatus
          ? "Notification marked as read."
          : "Notification marked as unread."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // ---------- MARK ALL AS READ ----------
  const markAllAsRead = async () => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await apiRequest(`${NOTIFICATIONS_API}read-all/`, {
        method: "PATCH",
      });

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, is_read: true }))
      );

      setSelectedNotification((previous) =>
        previous ? { ...previous, is_read: true } : previous
      );

      setUnreadCount(0);
      setSuccess("All notifications marked as read.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // ---------- DELETE NOTIFICATION ----------
  const deleteNotification = async (notificationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const notification = notifications.find(
        (item) => item.notification_id === notificationId
      );

      await apiRequest(`${NOTIFICATIONS_API}${notificationId}/delete/`, {
        method: "DELETE",
      });

      setNotifications((previous) =>
        previous.filter((item) => item.notification_id !== notificationId)
      );

      if (selectedNotification?.notification_id === notificationId) {
        setSelectedNotification(null);
      }

      if (notification && !notification.is_read) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      setSuccess("Notification deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // ---------- HELPERS ----------
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "application_submitted":
        return "📩";
      case "application_shortlisted":
        return "🎉";
      case "application_rejected":
        return "📋";
      default:
        return "🔔";
    }
  };

  const getNotificationLabel = (type) => {
    switch (type) {
      case "application_submitted":
        return "Application Submitted";
      case "application_shortlisted":
        return "Shortlisted";
      case "application_rejected":
        return "Application Update";
      default:
        return "General Notification";
    }
  };

  // ---------- LOADING ----------
  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#281E1C] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-500">
            Loading notifications...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 text-[#281E1C]">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">
            Notifications
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Stay updated about your job applications.
          </p>
        </div>

        <button
          onClick={fetchNotifications}
          disabled={actionLoading}
          className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium transition disabled:opacity-50"
        >
          ↻ Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Notifications
          </p>
          <p className="text-3xl font-semibold mt-2">
            {notifications.length}
          </p>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Unread Notifications
          </p>
          <p className="text-3xl font-semibold mt-2">
            {unreadCount}
          </p>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-100 text-green-700 rounded-xl p-4 text-sm">
          {success}
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* NOTIFICATION LIST */}
        <div className="lg:col-span-3 bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div>
              <h3 className="font-semibold">
                All Notifications
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {notifications.length} notification(s)
              </p>
            </div>

            <button
              onClick={markAllAsRead}
              disabled={actionLoading || unreadCount === 0}
              className="text-sm font-medium text-[#C83214] hover:underline disabled:opacity-40"
            >
              Mark all as read
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-5xl mb-4">🔔</div>
              <h3 className="font-semibold text-lg">
                No notifications yet
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Your application updates will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => (
                <div
                  key={notification.notification_id}
                  onClick={() =>
                    openNotification(notification.notification_id)
                  }
                  className={`p-5 cursor-pointer transition hover:bg-gray-50 ${
                    selectedNotification?.notification_id ===
                    notification.notification_id
                      ? "bg-[#F7F4F1]"
                      : ""
                  } ${
                    !notification.is_read
                      ? "border-l-4 border-l-[#C83214]"
                      : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 shrink-0 rounded-full bg-[#F7F4F1] flex items-center justify-center text-xl">
                      {getNotificationIcon(
                        notification.notification_type
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-sm">
                          {notification.title}
                        </h4>

                        {!notification.is_read && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#C83214] mt-1 shrink-0" />
                        )}
                      </div>

                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {notification.message}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <span className="text-xs text-gray-400">
                          {formatDate(notification.created_at)}
                        </span>

                        <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
                          {getNotificationLabel(
                            notification.notification_type
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* NOTIFICATION DETAILS */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl shadow-sm p-5 h-fit">

          <h3 className="font-semibold text-lg mb-5">
            Notification Details
          </h3>

          {!selectedNotification ? (
            <div className="py-12 text-center">
              <div className="text-4xl mb-3">📨</div>
              <p className="text-sm text-gray-500">
                Select a notification to view its full details.
              </p>
            </div>
          ) : (
            <div className="space-y-5">

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#F7F4F1] flex items-center justify-center text-2xl">
                  {getNotificationIcon(
                    selectedNotification.notification_type
                  )}
                </div>

                <div>
                  <span className="text-xs text-gray-500">
                    {getNotificationLabel(
                      selectedNotification.notification_type
                    )}
                  </span>

                  <h4 className="font-semibold">
                    {selectedNotification.title}
                  </h4>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                  Message
                </p>
                <p className="text-sm text-gray-700 leading-7">
                  {selectedNotification.message}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                  Date & Time
                </p>
                <p className="text-sm text-gray-700">
                  {formatDate(selectedNotification.created_at)}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                  Status
                </p>

                <span
                  className={`inline-block px-3 py-1.5 rounded-full text-xs font-medium ${
                    selectedNotification.is_read
                      ? "bg-gray-100 text-gray-600"
                      : "bg-red-50 text-[#C83214]"
                  }`}
                >
                  {selectedNotification.is_read ? "Read" : "Unread"}
                </span>
              </div>

              {selectedNotification.related_url && (
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                    Related Link
                  </p>

                  <a
                    href={selectedNotification.related_url}
                    className="text-sm text-[#C83214] hover:underline break-all"
                  >
                    View related page →
                  </a>
                </div>
              )}

              <div className="border-t border-gray-100 pt-5 space-y-3">

                <button
                  onClick={() =>
                    toggleReadStatus(selectedNotification)
                  }
                  disabled={actionLoading}
                  className="w-full px-4 py-3 rounded-xl bg-[#281E1C] text-white text-sm font-medium hover:bg-[#3A2B28] disabled:opacity-50"
                >
                  {selectedNotification.is_read
                    ? "Mark as Unread"
                    : "Mark as Read"}
                </button>

                <button
                  onClick={() =>
                    deleteNotification(
                      selectedNotification.notification_id
                    )
                  }
                  disabled={actionLoading}
                  className="w-full px-4 py-3 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 disabled:opacity-50"
                >
                  Delete Notification
                </button>

              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
