
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const NOTIFICATIONS_API = `${API_BASE_URL}/api/dashboards/candidate/notifications/`;

export default function NotificationBell({ notificationsHref }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState("list");
  const [selectedNotification, setSelectedNotification] = useState(null);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");

  const notificationRef = useRef(null);

  // ---------------------------------------
  // NORMALIZE API RESPONSE
  // ---------------------------------------

  const getResponseData = (result) => {
    if (result?.data?.data !== undefined) {
      return result.data.data;
    }

    return result?.data;
  };

  // ---------------------------------------
  // API REQUEST
  // ---------------------------------------

  const apiRequest = useCallback(async (url, options = {}) => {
    const token = localStorage.getItem("accessToken");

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
  }, []);

  // ---------------------------------------
  // FETCH NOTIFICATIONS
  // ---------------------------------------

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [notificationResult, countResult] = await Promise.all([
        apiRequest(NOTIFICATIONS_API),
        apiRequest(`${NOTIFICATIONS_API}unread-count/`),
      ]);

      const notificationData = getResponseData(notificationResult);
      const countData = getResponseData(countResult);

      const notificationList = Array.isArray(notificationData)
        ? notificationData
        : [];

      const sortedNotifications = [...notificationList].sort((a, b) => {
        return (
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
        );
      });

      setNotifications(sortedNotifications);

      setUnreadCount(
        Number(
          countData?.unread_count ??
          countResult?.unread_count ??
          0
        )
      );
    } catch (err) {
      setError(err.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  // ---------------------------------------
  // INITIAL AUTHENTICATION
  // ---------------------------------------

  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      setIsAuthenticated(true);
      fetchNotifications();
    } else {
      setLoading(false);
    }
  }, [fetchNotifications]);

  // ---------------------------------------
  // ESCAPE KEY
  // ---------------------------------------

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);

        if (!detailsLoading && !deleting) {
          setModalOpen(false);
          setSelectedNotification(null);
          setModalView("list");
          setError("");
        }
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [detailsLoading, deleting]);

  // ---------------------------------------
  // OUTSIDE CLICK FOR DROPDOWN
  // ---------------------------------------

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // ---------------------------------------
  // BELL CLICK
  // ---------------------------------------

  const handleBellClick = async () => {
    if (dropdownOpen) {
      setDropdownOpen(false);
      return;
    }

    setDropdownOpen(true);
    await fetchNotifications();
  };

  // ---------------------------------------
  // OPEN ALL NOTIFICATIONS
  // ---------------------------------------

  const openAllNotifications = async () => {
    setDropdownOpen(false);
    setSelectedNotification(null);
    setModalView("list");
    setError("");
    setModalOpen(true);

    await fetchNotifications();
  };

  // ---------------------------------------
  // OPEN NOTIFICATION DETAILS
  // ---------------------------------------

  const openNotification = async (notificationId) => {
    try {
      setError("");
      setDetailsLoading(true);

      setSelectedNotification(null);
      setModalView("detail");
      setModalOpen(true);
      setDropdownOpen(false);

      const result = await apiRequest(
        `${NOTIFICATIONS_API}${notificationId}/`
      );

      let notification = getResponseData(result);

      if (
        !notification ||
        typeof notification !== "object" ||
        Array.isArray(notification)
      ) {
        throw new Error("Notification details not found.");
      }

      setSelectedNotification(notification);

      // Automatically mark unread notification as read
      if (!notification.is_read) {
        try {
          await apiRequest(
            `${NOTIFICATIONS_API}${notification.notification_id}/update/`,
            {
              method: "PATCH",
              body: JSON.stringify({
                is_read: true,
              }),
            }
          );

          notification = {
            ...notification,
            is_read: true,
          };

          setSelectedNotification(notification);

          setNotifications((previous) =>
            previous.map((item) =>
              item.notification_id === notification.notification_id
                ? { ...item, is_read: true }
                : item
            )
          );

          setUnreadCount((previous) => Math.max(0, previous - 1));
        } catch (readError) {
          console.error("Unable to mark as read:", readError);
        }
      }
    } catch (err) {
      setError(err.message || "Unable to open notification.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // ---------------------------------------
  // BACK TO NOTIFICATIONS
  // ---------------------------------------

  const backToNotifications = async () => {
    setSelectedNotification(null);
    setModalView("list");
    setError("");

    await fetchNotifications();
  };

  // ---------------------------------------
  // DELETE NOTIFICATION
  // ---------------------------------------

  const deleteNotification = async () => {
    if (!selectedNotification || deleting) return;

    try {
      setDeleting(true);
      setError("");

      const notificationId = selectedNotification.notification_id;

      await apiRequest(
        `${NOTIFICATIONS_API}${notificationId}/delete/`,
        {
          method: "DELETE",
        }
      );

      if (!selectedNotification.is_read) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      setNotifications((previous) =>
        previous.filter(
          (item) => item.notification_id !== notificationId
        )
      );

      setSelectedNotification(null);
      setModalView("list");
    } catch (err) {
      setError(err.message || "Unable to delete notification.");
    } finally {
      setDeleting(false);
    }
  };

  // ---------------------------------------
  // DATE FORMAT
  // ---------------------------------------

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // ---------------------------------------
  // NOTIFICATION ICON
  // ---------------------------------------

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

  // ---------------------------------------
  // NOTIFICATION LABEL
  // ---------------------------------------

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

  // ---------------------------------------
  // NOTIFICATION ITEM
  // ---------------------------------------

  const renderNotificationItem = (notification) => (
    <button
      key={notification.notification_id}
      type="button"
      onClick={() => openNotification(notification.notification_id)}
      className="w-full text-left px-5 py-4 flex items-start gap-3 hover:bg-[#F7F4F1] transition"
    >
      <span className="w-11 h-11 shrink-0 rounded-full bg-[#F7F4F1] flex items-center justify-center text-xl">
        {getNotificationIcon(notification.notification_type)}
      </span>

      <span className="flex-1 min-w-0">
        <span className="flex items-center justify-between gap-3">
          <span
            className={`text-sm truncate ${
              !notification.is_read
                ? "font-semibold text-[#281E1C]"
                : "font-medium text-gray-700"
            }`}
          >
            {notification.title || "Notification"}
          </span>

          {!notification.is_read && (
            <span className="w-2 h-2 shrink-0 rounded-full bg-[#F86B2B]" />
          )}
        </span>

        <span className="block text-sm text-gray-500 mt-1 line-clamp-2">
          {notification.message || "No message available."}
        </span>

        <span className="block text-xs text-gray-400 mt-2">
          {formatDate(notification.created_at)}
        </span>
      </span>
    </button>
  );

  // ---------------------------------------
  // AUTHENTICATION CHECK
  // ---------------------------------------

  if (!isAuthenticated) {
    return null;
  }

  const latestNotifications = notifications.slice(0, 5);

  return (
    <>
      {/* =====================================
          NOTIFICATION BELL
      ====================================== */}

      <div
        ref={notificationRef}
        className="relative flex items-center"
      >
        <button
          type="button"
          onClick={handleBellClick}
          aria-label="Open notifications"
          aria-expanded={dropdownOpen}
          className="relative w-10 h-10 flex items-center justify-center rounded-full text-[#1A1A1A] hover:bg-[#F4F4F2] transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>

          {/* UNREAD COUNT */}

          {unreadCount > 0 && (
            <span className="absolute top-[5px] right-[5px] min-w-[17px] h-[17px] px-1 rounded-full bg-[#C83214] text-white text-[9px] font-semibold flex items-center justify-center border-2 border-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* =====================================
            RECENT NOTIFICATIONS DROPDOWN
        ====================================== */}

        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-3 w-[min(390px,calc(100vw-2rem))] bg-white border border-gray-100 rounded-2xl shadow-xl z-[100] overflow-hidden">
            {/* HEADER */}

            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-base font-semibold text-[#281E1C]">
                  Notifications
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  {unreadCount} unread notification
                  {unreadCount !== 1 ? "s" : ""}
                </p>
              </div>

              <button
                type="button"
                onClick={fetchNotifications}
                disabled={loading}
                aria-label="Refresh notifications"
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition disabled:opacity-40"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 7v5h-5" />
                  <path d="M4 17v-5h5" />
                  <path d="M5.6 9a7 7 0 0 1 11.5-2L20 12" />
                  <path d="M4 12l2.9 5a7 7 0 0 0 11.5-2" />
                </svg>
              </button>
            </div>

            {/* DROPDOWN CONTENT */}

            <div className="max-h-[390px] overflow-y-auto">
              {loading ? (
                <div className="py-12 text-center">
                  <div className="w-8 h-8 border-[3px] border-[#281E1C] border-t-transparent rounded-full animate-spin mx-auto" />

                  <p className="text-sm text-gray-500 mt-3">
                    Loading notifications...
                  </p>
                </div>
              ) : error ? (
                <div className="p-5 text-center">
                  <p className="text-sm text-red-600">{error}</p>

                  <button
                    type="button"
                    onClick={fetchNotifications}
                    className="text-sm text-[#C83214] font-medium mt-3 hover:underline"
                  >
                    Try again
                  </button>
                </div>
              ) : latestNotifications.length === 0 ? (
                <div className="py-12 px-5 text-center">
                  <div className="text-4xl mb-3">🔔</div>

                  <h4 className="text-sm font-semibold text-[#281E1C]">
                    No notifications yet
                  </h4>

                  <p className="text-xs text-gray-500 mt-2">
                    Your notifications will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {latestNotifications.map(renderNotificationItem)}
                </div>
              )}
            </div>

            {/* VIEW ALL */}

            <div className="border-t border-gray-100 p-3">
              <button
                type="button"
                onClick={openAllNotifications}
                className="block w-full text-center text-sm font-semibold text-[#C83214] hover:text-[#A62912] py-2 transition"
              >
                View All Notifications
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =====================================
          MODAL - REACT PORTAL
          RENDERED DIRECTLY INSIDE BODY
      ====================================== */}

      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] bg-black/50 backdrop-blur-[3px] flex items-start sm:items-center justify-center overflow-y-auto p-3 sm:p-5"
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget &&
                !detailsLoading &&
                !deleting
              ) {
                setModalOpen(false);
                setSelectedNotification(null);
                setModalView("list");
                setError("");
              }
            }}
          >
            {/* MODAL CONTAINER */}

            <div className="relative my-auto w-full max-w-2xl max-h-[calc(100dvh-2rem)] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
              {/* =================================
                  MODAL HEADER
              ================================== */}

              <div className="flex items-center justify-between px-5 sm:px-7 py-5 border-b border-gray-100 shrink-0">
                <div className="flex items-center gap-3">
                  {modalView === "detail" && (
                    <button
                      type="button"
                      onClick={backToNotifications}
                      disabled={detailsLoading || deleting}
                      aria-label="Back to notifications"
                      className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 text-gray-600 transition disabled:opacity-40"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                  )}

                  <div>
                    <h3 className="text-lg font-semibold text-[#281E1C]">
                      {modalView === "list"
                        ? "All Notifications"
                        : "Notification Details"}
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      {modalView === "list"
                        ? `${notifications.length} notification${notifications.length !== 1 ? "s" : ""} · ${unreadCount} unread`
                        : "Full notification information"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!detailsLoading && !deleting) {
                      setModalOpen(false);
                      setSelectedNotification(null);
                      setModalView("list");
                      setError("");
                    }
                  }}
                  disabled={detailsLoading || deleting}
                  aria-label="Close notifications"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 transition disabled:opacity-40"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>

              {/* =================================
                  ALL NOTIFICATIONS LIST
              ================================== */}

              {modalView === "list" && (
                <div className="flex-1 overflow-y-auto min-h-0">
                  {loading ? (
                    <div className="py-20 text-center">
                      <div className="w-9 h-9 border-[3px] border-[#281E1C] border-t-transparent rounded-full animate-spin mx-auto" />

                      <p className="text-sm text-gray-500 mt-4">
                        Loading all notifications...
                      </p>
                    </div>
                  ) : error ? (
                    <div className="py-16 px-5 text-center">
                      <p className="text-sm text-red-600">{error}</p>

                      <button
                        type="button"
                        onClick={fetchNotifications}
                        className="mt-4 text-sm font-semibold text-[#C83214] hover:underline"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="py-20 px-5 text-center">
                      <div className="text-5xl mb-4">🔔</div>

                      <h4 className="text-base font-semibold text-[#281E1C]">
                        No notifications yet
                      </h4>

                      <p className="text-sm text-gray-500 mt-2">
                        You will see your notifications here when they arrive.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {notifications.map(renderNotificationItem)}
                    </div>
                  )}
                </div>
              )}

              {/* =================================
                  NOTIFICATION DETAILS
              ================================== */}

              {modalView === "detail" && (
                <div className="flex-1 overflow-y-auto min-h-0">
                  {detailsLoading ? (
                    <div className="py-20 text-center">
                      <div className="w-9 h-9 border-[3px] border-[#281E1C] border-t-transparent rounded-full animate-spin mx-auto" />

                      <p className="text-sm text-gray-500 mt-4">
                        Loading notification details...
                      </p>
                    </div>
                  ) : error && !selectedNotification ? (
                    <div className="py-16 px-5 text-center">
                      <p className="text-sm text-red-600">{error}</p>

                      <button
                        type="button"
                        onClick={backToNotifications}
                        className="mt-4 text-sm font-semibold text-[#C83214] hover:underline"
                      >
                        Back to Notifications
                      </button>
                    </div>
                  ) : selectedNotification ? (
                    <div className="p-5 sm:p-7 space-y-6">
                      {/* TITLE */}

                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 shrink-0 rounded-2xl bg-[#F7F4F1] flex items-center justify-center text-2xl">
                          {getNotificationIcon(
                            selectedNotification.notification_type
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[#C83214]">
                            {getNotificationLabel(
                              selectedNotification.notification_type
                            )}
                          </p>

                          <h4 className="text-lg font-semibold text-[#281E1C] mt-1 break-words">
                            {selectedNotification.title || "Notification"}
                          </h4>
                        </div>
                      </div>

                      {/* MESSAGE */}

                      <div className="bg-[#F7F4F1] rounded-xl p-5">
                        <p className="text-xs uppercase tracking-wider font-semibold text-gray-400 mb-3">
                          Message
                        </p>

                        <p className="text-sm text-gray-700 leading-7 whitespace-pre-wrap break-words">
                          {selectedNotification.message ||
                            "No message available."}
                        </p>
                      </div>

                      {/* DATE & TIME */}

                      <div>
                        <p className="text-xs uppercase tracking-wider font-semibold text-gray-400 mb-2">
                          Date & Time
                        </p>

                        <p className="text-sm text-gray-700">
                          {formatDate(selectedNotification.created_at)}
                        </p>
                      </div>

                      {/* STATUS */}

                      <div>
                        <p className="text-xs uppercase tracking-wider font-semibold text-gray-400 mb-2">
                          Status
                        </p>

                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                            selectedNotification.is_read
                              ? "bg-gray-100 text-gray-600"
                              : "bg-red-50 text-[#C83214]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              selectedNotification.is_read
                                ? "bg-gray-400"
                                : "bg-[#C83214]"
                            }`}
                          />

                          {selectedNotification.is_read ? "Read" : "Unread"}
                        </span>
                      </div>

                      {/* RELATED LINK */}

                      {selectedNotification.related_url && (
                        <div>
                          <p className="text-xs uppercase tracking-wider font-semibold text-gray-400 mb-2">
                            Related Link
                          </p>

                          <a
                            href={selectedNotification.related_url}
                            className="inline-flex items-center gap-2 text-sm font-medium text-[#C83214] hover:underline break-all"
                          >
                            View Related Page

                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M7 17 17 7" />
                              <path d="M7 7h10v10" />
                            </svg>
                          </a>
                        </div>
                      )}

                      {/* ACTION BUTTONS */}

                      <div className="border-t border-gray-100 pt-5 flex flex-col sm:flex-row gap-3">
                        <button
                          type="button"
                          onClick={deleteNotification}
                          disabled={deleting}
                          className="px-5 py-3 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition disabled:opacity-50"
                        >
                          {deleting
                            ? "Deleting..."
                            : "Delete Notification"}
                        </button>

                        <button
                          type="button"
                          onClick={backToNotifications}
                          disabled={deleting}
                          className="flex-1 px-5 py-3 rounded-xl bg-[#281E1C] text-white text-sm font-medium hover:bg-[#3A2B28] transition disabled:opacity-50"
                        >
                          Back to Notifications
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
