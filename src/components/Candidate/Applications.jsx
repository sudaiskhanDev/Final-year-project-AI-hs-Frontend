
"use client";

import React, { useCallback, useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const APPLICATIONS_API =
  `${API_BASE_URL}/api/dashboards/candidate/my-applications/`;

const RESUMES_API =
  `${API_BASE_URL}/api/dashboards/candidate/my-resumes/`;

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

const getStatusStyle = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "applied":
      return "bg-blue-100 text-blue-700";
    case "shortlisted":
      return "bg-purple-100 text-purple-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "hired":
      return "bg-green-100 text-green-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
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
      headers: {
        Authorization: `Bearer ${token}`,
      },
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

      await apiRequest(
        `${APPLICATIONS_API}create/`,
        "POST",
        {
          job_id: jobId,
          resume_id: resumeId,
        }
      );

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

      const result = await apiRequest(
        `${APPLICATIONS_API}${id}/`
      );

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

      await apiRequest(
        `${APPLICATIONS_API}${id}/update/`,
        "PATCH",
        {
          resume_id: resumeId,
        }
      );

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

      await apiRequest(
        `${APPLICATIONS_API}${id}/delete/`,
        "DELETE"
      );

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

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard title="Total Applications" count={totalApplications} icon="📋" />
        <StatCard title="Applied" count={appliedCount} icon="📨" />
        <StatCard title="Shortlisted" count={shortlistedCount} icon="⭐" />
        <StatCard title="Rejected" count={rejectedCount} icon="✕" />
        <StatCard title="Hired" count={hiredCount} icon="🎉" />
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              My Job Applications
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Manage and track your submitted applications.
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">

            <button
              onClick={fetchApplications}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm hover:bg-slate-700 disabled:opacity-50"
            >
              ↻ Refresh
            </button>

            <button
              onClick={() => {
                setShowCreateModal(true);
                setError("");
                setSuccess("");
                fetchResumes();
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              + Apply to Job
            </button>

          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mt-5 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
            {success}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <div className="w-9 h-9 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-500 mt-4">
              Loading applications...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && applications.length === 0 && (
          <div className="py-16 text-center">
            <div className="text-5xl mb-4">📭</div>

            <h3 className="text-lg font-semibold text-slate-800">
              No Applications Yet
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              You have not applied for any jobs yet.
            </p>
          </div>
        )}

        {/* Applications List */}
        {!loading && applications.length > 0 && (
          <div className="mt-6 space-y-4">

            {applications.map((application) => {
              const id = application.application_id;
              const status = application.application_status || "unknown";
              const companyName = getCompanyName(application);

              return (
                <div
                  key={id}
                  className="border border-slate-200 rounded-xl p-5 hover:border-blue-300 transition"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                    {/* Job Information */}
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
                        💼
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-800">
                          {getJobTitle(application)}
                        </h3>

                        {companyName && (
                          <p className="text-sm text-slate-500 mt-1">
                            {companyName}
                          </p>
                        )}

                        <p className="text-xs text-slate-400 mt-2">
                          Application ID: #{id}
                        </p>
                      </div>
                    </div>

                    {/* Date and Status */}
                    <div className="flex flex-wrap items-center gap-4">

                      <div>
                        <p className="text-xs text-slate-400 mb-1">
                          Applied On
                        </p>
                        <p className="text-sm font-medium text-slate-700">
                          {formatDate(application.applied_at)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400 mb-1">
                          Status
                        </p>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(status)}`}>
                          {status}
                        </span>
                      </div>

                    </div>
                  </div>

                  {/* CRUD Buttons */}
                  <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-100">

                    <button
                      onClick={() => handleViewDetails(application)}
                      disabled={actionLoading}
                      className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50"
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => handleEdit(application)}
                      className="px-4 py-2 rounded-lg bg-amber-500 text-white text-sm hover:bg-amber-600"
                    >
                      Edit Application
                    </button>

                    <button
                      onClick={() => {
                        setDeletingApplication(application);
                        setError("");
                        setSuccess("");
                      }}
                      className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700"
                    >
                      Delete Application
                    </button>

                  </div>
                </div>
              );
            })}

          </div>
        )}
      </div>

      {/* CREATE APPLICATION MODAL */}
      {showCreateModal && (
        <Modal title="Apply to a Job" onClose={() => setShowCreateModal(false)}>

          <form onSubmit={handleCreateApplication} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Job ID
              </label>

              <input
                type="number"
                min="1"
                required
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                placeholder="Enter Job ID"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <p className="text-xs text-slate-400 mt-1">
                Enter the ID of the job you want to apply for.
              </p>
            </div>

            <ResumeSelect
              resumes={resumes}
              resumeId={resumeId}
              setResumeId={setResumeId}
            />

            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
              >
                {actionLoading ? "Submitting..." : "Submit Application"}
              </button>

            </div>

          </form>
        </Modal>
      )}

      {/* UPDATE APPLICATION MODAL */}
      {editingApplication && (
        <Modal title="Edit Application" onClose={() => setEditingApplication(null)}>

          <form onSubmit={handleUpdateApplication} className="space-y-5">

            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-xs text-slate-500">
                Job
              </p>

              <p className="font-semibold text-slate-800">
                {getJobTitle(editingApplication)}
              </p>

              <p className="text-xs text-slate-400 mt-1">
                Application #{editingApplication.application_id}
              </p>
            </div>

            <ResumeSelect
              resumes={resumes}
              resumeId={resumeId}
              setResumeId={setResumeId}
            />

            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={() => setEditingApplication(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
              >
                {actionLoading ? "Updating..." : "Update Application"}
              </button>

            </div>

          </form>
        </Modal>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingApplication && (
        <Modal title="Delete Application" onClose={() => setDeletingApplication(null)}>

          <div className="space-y-5">

            <div className="text-center py-3">
              <div className="text-5xl mb-3">⚠️</div>

              <h3 className="font-semibold text-slate-800">
                Are you sure?
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                You are about to delete your application for:
              </p>

              <p className="font-bold text-slate-800 mt-2">
                {getJobTitle(deletingApplication)}
              </p>

              <p className="text-xs text-red-600 mt-3">
                This action cannot be undone.
              </p>
            </div>

            <div className="flex justify-end gap-3">

              <button
                onClick={() => setDeletingApplication(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteApplication}
                disabled={actionLoading}
                className="px-5 py-2 rounded-lg bg-red-600 text-white font-semibold disabled:opacity-50"
              >
                {actionLoading ? "Deleting..." : "Confirm Delete"}
              </button>

            </div>

          </div>
        </Modal>
      )}

      {/* VIEW DETAILS MODAL */}
      {selectedApplication && (
        <Modal title="Application Details" onClose={() => setSelectedApplication(null)}>

          <div className="space-y-5">

            <div>
              <p className="text-xs text-slate-400 mb-1">
                Job Title
              </p>

              <h3 className="text-xl font-bold text-slate-800">
                {getJobTitle(selectedApplication)}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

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

            {selectedApplication.job_description && (
              <div>
                <p className="text-xs text-slate-400 mb-2">
                  Job Description
                </p>

                <p className="text-sm text-slate-600 leading-7 whitespace-pre-line">
                  {selectedApplication.job_description}
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedApplication(null)}
                className="px-5 py-2 rounded-lg bg-slate-800 text-white text-sm"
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

// Reusable Modal
const Modal = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl p-6"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-6 pb-4 border-b">
        <h2 className="text-lg font-bold text-slate-800">
          {title}
        </h2>

        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-xl"
        >
          ×
        </button>
      </div>

      {children}
    </div>
  </div>
);

// Resume Dropdown
const ResumeSelect = ({ resumes, resumeId, setResumeId }) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 mb-2">
      Select Resume
    </label>

    <select
      required
      value={resumeId}
      onChange={(e) => setResumeId(e.target.value)}
      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="">Choose your resume</option>

      {resumes.map((resume) => (
        <option
          key={resume.resume_id}
          value={resume.resume_id}
        >
          {resume.file_name}
        </option>
      ))}
    </select>

    {resumes.length === 0 && (
      <p className="text-xs text-red-500 mt-2">
        No saved resumes found. Please upload a resume first.
      </p>
    )}
  </div>
);

// Statistics Card
const StatCard = ({ title, count, icon }) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 mt-2">
          {count}
        </h3>
      </div>

      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-xl">
        {icon}
      </div>
    </div>
  </div>
);

// Detail Item
const DetailItem = ({ label, value }) => (
  <div>
    <p className="text-xs text-slate-400 mb-1">{label}</p>

    <p className="text-sm font-semibold text-slate-700">
      {value || "Not Available"}
    </p>
  </div>
);

export default Applications;
