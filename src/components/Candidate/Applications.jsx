"use client";

import React, { useCallback, useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const APPLICATIONS_API = `${API_BASE_URL}/api/dashboards/candidate/my-applications/`;
const RESUMES_API = `${API_BASE_URL}/api/dashboards/candidate/my-resumes/`;

const getToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
};

const getResponseData = (result) => {
  let data = result?.data ?? result;

  if (data?.data !== undefined) {
    data = data.data;
  }

  return data;
};

const getList = (result) => {
  const data = getResponseData(result);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.applications)) return data.applications;
  if (Array.isArray(data?.resumes)) return data.resumes;

  return [];
};

const getJobTitle = (application) =>
  application?.job_title ||
  application?.job?.job_title ||
  "Job Title Not Available";

const getCompanyName = (application) =>
  application?.company_name ||
  application?.job?.company_name ||
  application?.job?.hr?.company_name ||
  "";

const formatDate = (date) => {
  if (!date) return "Not Available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not Available";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Semantic status pill styles (light surfaces + semantic colors)
const getStatusStyle = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "applied":
      return "bg-[#EFF6FF] text-[#2563EB]";
    case "shortlisted":
      return "bg-[#F5F3FF] text-[#7C3AED]";
    case "rejected":
      return "bg-[#FEF2F2] text-[#DC2626]";
    case "hired":
      return "bg-[#ECFDF5] text-[#16A34A]";
    default:
      return "bg-[#F7F7F8] text-[#6B7280]";
  }
};

// SVG icons for stats
const STAT_ICONS = {
  total: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <line x1="9" y1="12" x2="15" y2="12" />
      <line x1="9" y1="16" x2="13" y2="16" />
    </svg>
  ),
  applied: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <path d="M22 2L11 13" />
      <path d="M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  ),
  shortlisted: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <polygon points="12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.8 5.8 21 7 14 2 9.3 9 8.5 12 2" />
    </svg>
  ),
  rejected: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6M9 9l6 6" />
    </svg>
  ),
  hired: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <circle cx="12" cy="12" r="10" />
      <polyline points="8 12 11 15 16 9" />
    </svg>
  ),
};

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [resumes, setResumes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const [selectedApplication, setSelectedApplication] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [deletingApplication, setDeletingApplication] = useState(null);

  const [jobId, setJobId] = useState("");
  const [resumeId, setResumeId] = useState("");

  // Common API request function
  const apiRequest = async (url, method = "GET", body = null) => {
    const token = getToken();

    if (!token) {
      throw new Error("Please login again. Authentication token not found.");
    }

    const options = {
      method,
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    };

    if (body) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok || result?.success === false) {
      throw new Error(result?.message || "Something went wrong.");
    }

    return result;
  };

  // READ ALL APPLICATIONS
  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest(APPLICATIONS_API);
      setApplications(getList(result));
    } catch (err) {
      console.error("Applications Fetch Error:", err);
      setError(err.message);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch candidate resumes
  const fetchResumes = useCallback(async () => {
    try {
      const result = await apiRequest(RESUMES_API);
      setResumes(getList(result));
    } catch (err) {
      console.error("Resume Fetch Error:", err);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
    fetchResumes();
  }, [fetchApplications, fetchResumes]);

  // CREATE APPLICATION
  const handleCreateApplication = async (e) => {
    e.preventDefault();

    if (!jobId.trim() || !resumeId) {
      setError("Please enter Job ID and select a resume.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await apiRequest(`${APPLICATIONS_API}create/`, "POST", {
        job_id: jobId,
        resume_id: resumeId,
      });

      setSuccess("Application submitted successfully!");

      setShowCreateModal(false);
      setJobId("");
      setResumeId("");

      await fetchApplications();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // READ SINGLE APPLICATION
  const handleViewDetails = async (application) => {
    const id = application.application_id;

    try {
      setActionLoading(true);
      setError("");

      const result = await apiRequest(`${APPLICATIONS_API}${id}/`);
      setSelectedApplication(getResponseData(result));
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // OPEN EDIT MODAL
  const handleEdit = (application) => {
    setEditingApplication(application);
    setResumeId(String(application.resume_id || ""));
    setError("");
    setSuccess("");
  };

  // UPDATE APPLICATION
  const handleUpdateApplication = async (e) => {
    e.preventDefault();

    if (!resumeId) {
      setError("Please select a resume.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const id = editingApplication.application_id;

      await apiRequest(`${APPLICATIONS_API}${id}/update/`, "PATCH", {
        resume_id: resumeId,
      });

      setSuccess("Application updated successfully!");

      setEditingApplication(null);
      setResumeId("");

      await fetchApplications();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // DELETE APPLICATION
  const handleDeleteApplication = async () => {
    if (!deletingApplication) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const id = deletingApplication.application_id;

      await apiRequest(`${APPLICATIONS_API}${id}/delete/`, "DELETE");

      setSuccess("Application deleted successfully!");

      setDeletingApplication(null);

      await fetchApplications();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Statistics
  const totalApplications = applications.length;
  const appliedCount = applications.filter(
    (app) => app.application_status === "applied"
  ).length;
  const shortlistedCount = applications.filter(
    (app) => app.application_status === "shortlisted"
  ).length;
  const rejectedCount = applications.filter(
    (app) => app.application_status === "rejected"
  ).length;
  const hiredCount = applications.filter(
    (app) => app.application_status === "hired"
  ).length;

  return (
    <div className="space-y-6">

      {/* ==========================================================
          STATISTICS — 5 cards
      ========================================================== */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Applications" count={totalApplications} icon={STAT_ICONS.total} accent="dark" />
        <StatCard title="Applied" count={appliedCount} icon={STAT_ICONS.applied} accent="blue" />
        <StatCard title="Shortlisted" count={shortlistedCount} icon={STAT_ICONS.shortlisted} accent="purple" />
        <StatCard title="Rejected" count={rejectedCount} icon={STAT_ICONS.rejected} accent="red" />
        <StatCard title="Hired" count={hiredCount} icon={STAT_ICONS.hired} accent="green" />
      </div>

      {/* ==========================================================
          MAIN CARD
      ========================================================== */}
      <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#F3F4F6] pb-5 sm:flex-row sm:items-end">

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
              Job Applications
            </span>

            <h2 className="mt-4 text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#121212]">
              My Job Applications
            </h2>

            <p className="mt-1.5 text-[13px] text-[#6B7280]">
              Manage and track your submitted applications.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            <button
              onClick={fetchApplications}
              disabled={loading}
              className="
                inline-flex items-center gap-1.5 rounded-full
                border border-[#E5E7EB] bg-white px-5 py-2.5 text-[13px]
                font-medium text-[#121212] shadow-sm
                transition-all duration-200 hover:bg-[#F7F7F8]
                hover:-translate-y-0.5
                disabled:cursor-not-allowed disabled:opacity-50
                disabled:hover:translate-y-0
              "
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#E5E7EB] border-t-[#121212]" />
                  Loading...
                </>
              ) : (
                <>
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                    <path d="M21 3v5h-5" />
                  </svg>
                  Refresh
                </>
              )}
            </button>

            <button
              onClick={() => {
                setShowCreateModal(true);
                setError("");
                setSuccess("");
                fetchResumes();
              }}
              className="
                inline-flex items-center gap-1.5 rounded-full
                bg-[#0D0D0D] px-5 py-2.5 text-[13px] font-semibold
                text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                transition-all duration-200 hover:bg-[#222]
                hover:-translate-y-0.5
                focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
                focus:ring-offset-2
              "
            >
              + Apply to Job
            </button>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div
            role="status"
            className="mt-5 flex items-start gap-3 rounded-[16px] border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-[11px] font-bold text-white">
              ✓
            </span>
            <span className="flex-1 pt-0.5 text-[12px] font-medium leading-5 text-[#16A34A]">
              {success}
            </span>
            <button
              onClick={() => setSuccess("")}
              className="text-[11px] font-medium text-[#16A34A] hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-[16px] border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-[11px] font-bold text-white">
              !
            </span>
            <span className="flex-1 pt-0.5 text-[12px] font-medium leading-5 text-[#DC2626]">
              {error}
            </span>
            <button
              onClick={() => setError("")}
              className="text-[11px] font-medium text-[#DC2626] hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading — skeleton rows */}
        {loading && (
          <div className="mt-6 space-y-2.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-4 rounded-[18px] bg-[#F7F7F8] p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="h-11 w-11 animate-pulse rounded-full bg-[#E5E7EB]" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-40 animate-pulse rounded bg-[#E5E7EB]" />
                    <div className="h-2.5 w-24 animate-pulse rounded bg-[#E5E7EB]" />
                  </div>
                </div>
                <div className="h-8 w-24 animate-pulse rounded-full bg-[#E5E7EB]" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && applications.length === 0 && (
          <div className="mt-6 rounded-[18px] border-2 border-dashed border-[#E5E7EB] bg-[#F7F7F8] px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#9CA3AF] shadow-sm">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 12h-6l-2 3h-4l-2-3H2" />
                <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
              </svg>
            </div>

            <h3 className="mt-4 text-[16px] font-bold tracking-[-0.01em] text-[#121212]">
              No Applications Yet
            </h3>

            <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-[#6B7280]">
              You have not applied for any jobs yet. Start browsing open
              roles to submit your first application.
            </p>
          </div>
        )}

        {/* Applications List */}
        {!loading && applications.length > 0 && (
          <div className="mt-6 space-y-3">

            {applications.map((application) => {
              const id = application.application_id;
              const status = application.application_status || "unknown";
              const companyName = getCompanyName(application);

              return (
                <div
                  key={id}
                  className="
                    rounded-[18px] bg-[#F7F7F8] p-5
                    transition-all duration-200 hover:bg-[#F3F4F6]
                  "
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                    {/* Job Info */}
                    <div className="flex min-w-0 items-start gap-3.5">

                      {/* Icon */}
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0D0D0D] text-white">
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="2" y="7" width="20" height="14" rx="2" />
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                        </svg>
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
                          {getJobTitle(application)}
                        </h3>

                        {companyName && (
                          <p className="mt-0.5 truncate text-[12px] text-[#6B7280]">
                            {companyName}
                          </p>
                        )}

                        <p className="mt-1.5 text-[11px] font-medium text-[#9CA3AF] tabular-nums">
                          Application ID: #{id}
                        </p>
                      </div>
                    </div>

                    {/* Date + Status */}
                    <div className="flex flex-wrap items-center gap-5">

                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                          Applied On
                        </p>
                        <p className="mt-1 text-[13px] font-semibold text-[#121212] tabular-nums">
                          {formatDate(application.applied_at)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                          Status
                        </p>
                        <span
                          className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${getStatusStyle(status)}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
                          {status}
                        </span>
                      </div>

                    </div>
                  </div>

                  {/* CRUD Buttons */}
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-[#E5E7EB] pt-4">

                    <button
                      onClick={() => handleViewDetails(application)}
                      disabled={actionLoading}
                      className="
                        inline-flex items-center gap-1.5 rounded-full
                        border border-[#E5E7EB] bg-white px-4 py-2 text-[12px]
                        font-medium text-[#121212] shadow-sm
                        transition-all duration-200 hover:bg-white
                        hover:-translate-y-0.5
                        disabled:cursor-not-allowed disabled:opacity-50
                        disabled:hover:translate-y-0
                      "
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      View Details
                    </button>

                    <button
                      onClick={() => handleEdit(application)}
                      className="
                        inline-flex items-center gap-1.5 rounded-full
                        bg-[#0D0D0D] px-4 py-2 text-[12px] font-semibold
                        text-white shadow-[0_6px_16px_rgba(0,0,0,0.15)]
                        transition-all duration-200 hover:bg-[#222]
                        hover:-translate-y-0.5
                      "
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                      Edit Application
                    </button>

                    <button
                      onClick={() => {
                        setDeletingApplication(application);
                        setError("");
                        setSuccess("");
                      }}
                      className="
                        inline-flex items-center gap-1.5 rounded-full
                        bg-[#FEF2F2] px-4 py-2 text-[12px] font-medium
                        text-[#DC2626] transition-all duration-200
                        hover:bg-[#FEE2E2] hover:-translate-y-0.5
                      "
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      </svg>
                      Delete
                    </button>

                  </div>
                </div>
              );
            })}

          </div>
        )}
      </div>

      {/* ==========================================================
          CREATE APPLICATION MODAL
      ========================================================== */}
      {showCreateModal && (
        <Modal
          title="Apply to a Job"
          eyebrow="New Application"
          onClose={() => setShowCreateModal(false)}
        >
          <form onSubmit={handleCreateApplication} className="space-y-5">

            <div>
              <label className="mb-2 block text-[12px] font-semibold text-[#121212]">
                Job ID
              </label>

              <input
                type="number"
                min="1"
                required
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                placeholder="Enter Job ID"
                className="
                  w-full rounded-[14px] border border-transparent bg-[#F7F7F8]
                  px-4 py-3 text-[14px] font-medium text-[#121212]
                  placeholder:text-[#9CA3AF] transition-all duration-200
                  hover:border-[#E5E7EB]
                  focus:border-[#C83214] focus:bg-white focus:outline-none
                  focus:ring-2 focus:ring-[#C83214]/15
                "
              />

              <p className="mt-1.5 text-[11px] text-[#9CA3AF]">
                Enter the ID of the job you want to apply for.
              </p>
            </div>

            <ResumeSelect
              resumes={resumes}
              resumeId={resumeId}
              setResumeId={setResumeId}
            />

            <div className="flex justify-end gap-2 border-t border-[#F3F4F6] pt-5">

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="
                  inline-flex items-center justify-center gap-2
                  rounded-full border border-[#E5E7EB] bg-white
                  px-6 py-3 text-[13px] font-medium text-[#121212]
                  shadow-sm transition-all duration-200
                  hover:bg-[#F7F7F8] hover:-translate-y-0.5
                "
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="
                  inline-flex items-center justify-center gap-2
                  rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px]
                  font-semibold text-white
                  shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                  transition-all duration-200 hover:bg-[#222]
                  hover:-translate-y-0.5
                  focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
                  focus:ring-offset-2
                  disabled:cursor-not-allowed disabled:opacity-60
                  disabled:hover:translate-y-0
                "
              >
                {actionLoading ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

            </div>

          </form>
        </Modal>
      )}

      {/* ==========================================================
          UPDATE APPLICATION MODAL
      ========================================================== */}
      {editingApplication && (
        <Modal
          title="Edit Application"
          eyebrow="Update"
          onClose={() => setEditingApplication(null)}
        >
          <form onSubmit={handleUpdateApplication} className="space-y-5">

            <div className="rounded-[16px] bg-[#F7F7F8] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                Job
              </p>
              <p className="mt-1 text-[15px] font-semibold text-[#121212]">
                {getJobTitle(editingApplication)}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#9CA3AF] tabular-nums">
                Application #{editingApplication.application_id}
              </p>
            </div>

            <ResumeSelect
              resumes={resumes}
              resumeId={resumeId}
              setResumeId={setResumeId}
            />

            <div className="flex justify-end gap-2 border-t border-[#F3F4F6] pt-5">

              <button
                type="button"
                onClick={() => setEditingApplication(null)}
                className="
                  inline-flex items-center justify-center gap-2
                  rounded-full border border-[#E5E7EB] bg-white
                  px-6 py-3 text-[13px] font-medium text-[#121212]
                  shadow-sm transition-all duration-200
                  hover:bg-[#F7F7F8] hover:-translate-y-0.5
                "
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="
                  inline-flex items-center justify-center gap-2
                  rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px]
                  font-semibold text-white
                  shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                  transition-all duration-200 hover:bg-[#222]
                  hover:-translate-y-0.5
                  focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
                  focus:ring-offset-2
                  disabled:cursor-not-allowed disabled:opacity-60
                  disabled:hover:translate-y-0
                "
              >
                {actionLoading ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Updating...
                  </>
                ) : (
                  <>
                    Update Application <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

            </div>

          </form>
        </Modal>
      )}

      {/* ==========================================================
          DELETE CONFIRMATION MODAL
      ========================================================== */}
      {deletingApplication && (
        <Modal
          title="Delete Application"
          eyebrow="Confirm"
          onClose={() => setDeletingApplication(null)}
        >
          <div className="space-y-5">

            <div className="text-center py-2">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>

              <h3 className="mt-4 text-[16px] font-bold tracking-[-0.01em] text-[#121212]">
                Are you sure?
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-[13px] leading-6 text-[#6B7280]">
                You are about to delete your application for:
              </p>

              <p className="mt-2 text-[15px] font-bold text-[#121212]">
                {getJobTitle(deletingApplication)}
              </p>

              <p className="mt-3 text-[12px] font-medium text-[#DC2626]">
                This action cannot be undone.
              </p>

            </div>

            <div className="flex justify-end gap-2 border-t border-[#F3F4F6] pt-5">

              <button
                onClick={() => setDeletingApplication(null)}
                className="
                  inline-flex items-center justify-center gap-2
                  rounded-full border border-[#E5E7EB] bg-white
                  px-6 py-3 text-[13px] font-medium text-[#121212]
                  shadow-sm transition-all duration-200
                  hover:bg-[#F7F7F8] hover:-translate-y-0.5
                "
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteApplication}
                disabled={actionLoading}
                className="
                  inline-flex items-center justify-center gap-2
                  rounded-full bg-[#DC2626] px-6 py-3 text-[13px]
                  font-semibold text-white
                  shadow-[0_8px_20px_rgba(220,38,38,0.25)]
                  transition-all duration-200 hover:bg-[#B91C1C]
                  hover:-translate-y-0.5
                  focus:outline-none focus:ring-2 focus:ring-[#DC2626]/40
                  focus:ring-offset-2
                  disabled:cursor-not-allowed disabled:opacity-60
                  disabled:hover:translate-y-0
                "
              >
                {actionLoading ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Deleting...
                  </>
                ) : (
                  <>
                    Confirm Delete <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

            </div>

          </div>
        </Modal>
      )}

      {/* ==========================================================
          VIEW DETAILS MODAL
      ========================================================== */}
      {selectedApplication && (
        <Modal
          title="Application Details"
          eyebrow="Overview"
          onClose={() => setSelectedApplication(null)}
        >
          <div className="space-y-5">

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                Job Title
              </p>
              <h3 className="mt-1 text-[19px] font-bold tracking-[-0.01em] text-[#121212]">
                {getJobTitle(selectedApplication)}
              </h3>
            </div>

            {/* Details grid — white tiles in #F7F7F8 container */}
            <div className="rounded-[18px] bg-[#F7F7F8] p-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

                {getCompanyName(selectedApplication) && (
                  <DetailItem
                    label="Company"
                    value={getCompanyName(selectedApplication)}
                  />
                )}

                <DetailItem
                  label="Application Status"
                  value={selectedApplication.application_status}
                />

                <DetailItem
                  label="Applied Date"
                  value={formatDate(selectedApplication.applied_at)}
                />

                <DetailItem
                  label="Application ID"
                  value={selectedApplication.application_id}
                />

                <DetailItem
                  label="Job ID"
                  value={selectedApplication.job_id}
                />

                <DetailItem
                  label="Resume ID"
                  value={selectedApplication.resume_id}
                />

                <DetailItem
                  label="Resume Name"
                  value={selectedApplication.resume_name}
                />

                <DetailItem
                  label="Required Experience"
                  value={selectedApplication.required_exp}
                />

                <DetailItem
                  label="Application Deadline"
                  value={formatDate(selectedApplication.due_date)}
                />

              </div>
            </div>

            {selectedApplication.job_description && (
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                  Job Description
                </p>
                <div className="rounded-[18px] bg-[#F7F7F8] p-4">
                  <p className="whitespace-pre-line text-[13px] leading-7 text-[#4B5563]">
                    {selectedApplication.job_description}
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end border-t border-[#F3F4F6] pt-5">
              <button
                onClick={() => setSelectedApplication(null)}
                className="
                  inline-flex items-center justify-center gap-2
                  rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px]
                  font-semibold text-white
                  shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                  transition-all duration-200 hover:bg-[#222]
                  hover:-translate-y-0.5
                  focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
                  focus:ring-offset-2
                "
              >
                Close
              </button>
            </div>

          </div>
        </Modal>
      )}

    </div>
  );
};

// ============================================================
// REUSABLE MODAL
// ============================================================

const Modal = ({ title, eyebrow, onClose, children }) => (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D0D0D]/55 p-4 backdrop-blur-md"
    onClick={onClose}
  >
    <div
      className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[24px] bg-white shadow-[0_30px_90px_rgba(0,0,0,0.25)]"
      onClick={(e) => e.stopPropagation()}
    >

      {/* Header */}
      <div className="relative overflow-hidden px-6 pb-5 pt-7 sm:px-8 sm:pt-8">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[180px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.09),transparent_65%)]"
        />

        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
              {eyebrow || "Applications"}
            </span>
            <h2 className="mt-3 truncate text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#121212]">
              {title}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="
              flex h-9 w-9 shrink-0 items-center justify-center rounded-full
              border border-[#E5E7EB] bg-white text-[#121212] shadow-sm
              transition-all duration-200 hover:bg-[#F7F7F8]
              hover:-translate-y-0.5
            "
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 pb-7 sm:px-8 sm:pb-8">{children}</div>
    </div>
  </div>
);

// ============================================================
// RESUME DROPDOWN
// ============================================================

const ResumeSelect = ({ resumes, resumeId, setResumeId }) => (
  <div>
    <label className="mb-2 block text-[12px] font-semibold text-[#121212]">
      Select Resume
    </label>

    <select
      required
      value={resumeId}
      onChange={(e) => setResumeId(e.target.value)}
      className="
        w-full cursor-pointer rounded-[14px] border border-transparent
        bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium text-[#121212]
        transition-all duration-200 hover:border-[#E5E7EB]
        focus:border-[#C83214] focus:bg-white focus:outline-none
        focus:ring-2 focus:ring-[#C83214]/15
      "
    >
      <option value="">Choose your resume</option>

      {resumes.map((resume) => (
        <option key={resume.resume_id} value={resume.resume_id}>
          {resume.file_name}
        </option>
      ))}
    </select>

    {resumes.length === 0 && (
      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
        <span>↗</span> No saved resumes found. Please upload a resume first.
      </p>
    )}
  </div>
);

// ============================================================
// STATISTICS CARD
// ============================================================

const StatCard = ({ title, count, icon, accent = "dark" }) => {
  const accents = {
    dark: "bg-[#0D0D0D] text-white",
    blue: "bg-[#EFF6FF] text-[#2563EB]",
    purple: "bg-[#F5F3FF] text-[#7C3AED]",
    red: "bg-[#FEF2F2] text-[#DC2626]",
    green: "bg-[#ECFDF5] text-[#16A34A]",
  };

  const accentClass = accents[accent] || accents.dark;

  return (
    <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(80,20,0,0.12)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9CA3AF]">
            {title}
          </p>
          <h3 className="mt-2 text-[28px] font-bold leading-none tabular-nums text-[#121212]">
            {count}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${accentClass}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// DETAIL ITEM
// ============================================================

const DetailItem = ({ label, value }) => (
  <div className="rounded-[14px] bg-white p-3.5">
    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
      {label}
    </p>
    <p className="mt-1 break-words text-[13px] font-semibold text-[#121212]">
      {value || "Not Available"}
    </p>
  </div>
);

export default Applications;