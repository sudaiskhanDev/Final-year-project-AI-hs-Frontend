
"use client";

import React, { useEffect, useState, useCallback } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const HR_API = `${API_BASE_URL}/api/dashboards/hr`;

const STATUS_STYLES = {
  applied: "bg-blue-50 text-blue-700 border-blue-100",
  shortlisted: "bg-emerald-50 text-emerald-700 border-emerald-100",
  rejected: "bg-red-50 text-red-700 border-red-100",
  hired: "bg-purple-50 text-purple-700 border-purple-100",
};

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const normalized = (status || "unknown").toLowerCase();

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
        STATUS_STYLES[normalized] ||
        "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {normalized}
    </span>
  );
}

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const getHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }, []);

  // ==========================================================
  // FETCH HR APPLICATIONS
  // ==========================================================

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${HR_API}/applications/`,
        {
          method: "GET",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to fetch applications."
        );
      }

      setApplications(
        Array.isArray(result.data) ? result.data : []
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // ==========================================================
  // FETCH APPLICATION DETAIL
  // ==========================================================

  const openApplicationDetail = async (applicationId) => {
    setSelectedApplication(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const response = await fetch(
        `${HR_API}/applications/${applicationId}/`,
        {
          method: "GET",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to fetch application details."
        );
      }

      setSelectedApplication(result.data);
    } catch (err) {
      setDetailError(
        err.message || "Unable to load application details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // ==========================================================
  // FILTER APPLICATIONS
  // ==========================================================

  const filteredApplications = applications.filter((application) => {
    const query = search.toLowerCase();

    const matchesSearch =
      (application.candidate_name || "").toLowerCase().includes(query) ||
      (application.candidate_email || "").toLowerCase().includes(query) ||
      (application.job_title || "").toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" ||
      application.application_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const counts = {
    total: applications.length,
    applied: applications.filter(
      (item) => item.application_status === "applied"
    ).length,
    shortlisted: applications.filter(
      (item) => item.application_status === "shortlisted"
    ).length,
    rejected: applications.filter(
      (item) => item.application_status === "rejected"
    ).length,
  };

  // ==========================================================
  // APPLICATION DETAIL VIEW
  // ==========================================================

  if (selectedApplication) {
    const application = selectedApplication;

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedApplication(null)}
          className="flex items-center gap-2 text-sm font-semibold text-[#8A7770] transition hover:text-[#C83214]"
        >
          <span>←</span>
          Back to Applications
        </button>

        <div className="rounded-3xl border border-[#EAE3DE] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A18F87]">
                Application #{application.application_id}
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#281E1C]">
                {application.candidate_name || "Unknown Candidate"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {application.candidate_email || "Email unavailable"}
              </p>
            </div>

            <StatusBadge status={application.application_status} />
          </div>

          <div className="my-7 border-t border-[#F0EBE7]" />

          <h3 className="mb-5 text-lg font-bold text-[#281E1C]">
            Application Information
          </h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailItem
              label="Candidate ID"
              value={application.candidate}
            />

            <DetailItem
              label="Application ID"
              value={application.application_id}
            />

            <DetailItem
              label="Applied For"
              value={application.job_title}
            />

            <DetailItem
              label="Job ID"
              value={application.job}
            />

            <DetailItem
              label="Resume"
              value={application.resume_file || "No resume attached"}
            />

            <DetailItem
              label="Resume ID"
              value={application.resume || "Not available"}
            />

            <DetailItem
              label="Application Status"
              value={
                <StatusBadge
                  status={application.application_status}
                />
              }
            />

            <DetailItem
              label="Applied Date"
              value={formatDate(application.applied_at)}
            />
          </div>

          <div className="mt-8 rounded-2xl bg-[#F8F5F2] p-5">
            <p className="text-sm font-semibold text-[#281E1C]">
              Application Review
            </p>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              This application is available in read-only mode.
              Its current status is managed by the existing
              recruitment evaluation workflow.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // APPLICATIONS LIST VIEW
  // ==========================================================

  return (
    <div className="space-y-7">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#281E1C]">
            Applications
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Review applications received for your posted jobs.
          </p>
        </div>

        <button
          onClick={fetchApplications}
          disabled={loading}
          className="rounded-xl border border-[#E8DED8] bg-white px-5 py-3 text-sm font-semibold text-[#281E1C] transition hover:bg-[#F8F5F2] disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Applications"
          value={counts.total}
          icon="▤"
        />

        <SummaryCard
          title="Applied"
          value={counts.applied}
          icon="◷"
        />

        <SummaryCard
          title="Shortlisted"
          value={counts.shortlisted}
          icon="✓"
        />

        <SummaryCard
          title="Rejected"
          value={counts.rejected}
          icon="×"
        />
      </div>

      {/* SEARCH AND FILTER */}

      <div className="flex flex-col gap-3 rounded-2xl border border-[#EAE3DE] bg-white p-4 sm:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search candidate or job..."
          className="min-w-0 flex-1 rounded-xl border border-[#EAE3DE] bg-[#FAF9F7] px-4 py-3 text-sm outline-none transition focus:border-[#C83214]"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#EAE3DE] bg-[#FAF9F7] px-4 py-3 text-sm outline-none focus:border-[#C83214]"
        >
          <option value="all">All Statuses</option>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="rejected">Rejected</option>
          <option value="hired">Hired</option>
        </select>
      </div>

      {/* LOADING */}

      {loading && (
        <div className="rounded-2xl border border-[#EAE3DE] bg-white p-12 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#E8DED8] border-t-[#C83214]" />
          <p className="mt-4 text-sm text-gray-500">
            Loading applications...
          </p>
        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
          <p className="text-sm font-semibold text-red-700">
            {error}
          </p>

          <button
            onClick={fetchApplications}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* DETAIL LOADING / ERROR */}

      {!loading && !error && detailLoading && (
        <div className="rounded-2xl border border-[#EAE3DE] bg-white p-10 text-center text-sm text-gray-500">
          Loading application details...
        </div>
      )}

      {!loading && !error && detailError && (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
          <p className="text-sm text-red-700">{detailError}</p>
        </div>
      )}

      {/* APPLICATION LIST */}

      {!loading && !error && !detailLoading && (
        <div className="overflow-hidden rounded-2xl border border-[#EAE3DE] bg-white shadow-sm">
          <div className="border-b border-[#F0EBE7] px-6 py-5">
            <h3 className="font-bold text-[#281E1C]">
              Received Applications
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              {filteredApplications.length} applications found
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="text-4xl text-[#D5C8C0]">▤</div>

              <h3 className="mt-4 font-semibold text-[#281E1C]">
                No applications found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Applications for your posted jobs will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EBE7]">
              {filteredApplications.map((application) => (
                <div
                  key={application.application_id}
                  className="flex flex-col justify-between gap-4 px-6 py-5 transition hover:bg-[#FCFAF8] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h4 className="font-semibold text-[#281E1C]">
                        {application.candidate_name || "Unknown Candidate"}
                      </h4>

                      <StatusBadge
                        status={application.application_status}
                      />
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                      {application.candidate_email || "Email unavailable"}
                    </p>

                    <p className="mt-2 text-sm font-medium text-[#8A7770]">
                      Applied for: {application.job_title || "Unknown Job"}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Applied {formatDate(application.applied_at)}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      openApplicationDetail(application.application_id)
                    }
                    className="shrink-0 rounded-xl bg-[#281E1C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C83214]"
                  >
                    View Details →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

function SummaryCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-[#EAE3DE] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>

        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5EFEB] text-lg text-[#C83214]">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold text-[#281E1C]">
        {value}
      </p>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <div className="mt-2 text-sm font-medium text-[#281E1C]">
        {value || "Not available"}
      </div>
    </div>
  );
}
