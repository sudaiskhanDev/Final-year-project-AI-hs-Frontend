
"use client";

import React, { useEffect, useMemo, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const HR_API = `${API_BASE_URL}/api/dashboards/hr`;

const EMPTY_FORM = {
  job_title: "",
  job_description: "",
  category: "",
  subcategory: "",
  required_exp: "0",
  minimum_score: "0",
  due_date: "",
  skills: [],
  qualifications: [],
};

// ============================================================
// API HELPERS
// ============================================================

async function readResponse(response) {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function extractList(payload) {
  if (Array.isArray(payload)) return payload;

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.results)) {
    return payload.results;
  }

  if (Array.isArray(payload?.data?.results)) {
    return payload.data.results;
  }

  return [];
}

function getResponseMessage(payload, fallback) {
  if (typeof payload?.message === "string") {
    return payload.message;
  }

  if (typeof payload?.detail === "string") {
    return payload.detail;
  }

  return fallback;
}

function getErrorMessage(payload, fallback) {
  if (typeof payload?.message === "string") {
    return payload.message;
  }

  if (typeof payload?.detail === "string") {
    return payload.detail;
  }

  if (payload && typeof payload === "object") {
    const messages = Object.entries(payload)
      .filter(
        ([key]) =>
          !["success", "status", "code"].includes(key)
      )
      .map(([key, value]) => {
        const message = Array.isArray(value)
          ? value.join(", ")
          : typeof value === "string"
          ? value
          : JSON.stringify(value);

        return `${key}: ${message}`;
      });

    if (messages.length > 0) {
      return messages.join(" | ");
    }
  }

  return fallback;
}

async function apiRequest(endpoint, token, options = {}) {
  const { method = "GET", body } = options;

  const response = await fetch(`${HR_API}${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
    cache: "no-store",
  });

  const payload = await readResponse(response);

  if (!response.ok) {
    throw new Error(
      getErrorMessage(payload, "Something went wrong.")
    );
  }

  return payload;
}

async function fetchMasterData(endpoint, token) {
  const payload = await apiRequest(
    `/masterdata/${endpoint}`,
    token
  );

  return extractList(payload);
}

// ============================================================
// DATE HELPERS
// ============================================================

function getLocalDateString() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getRelationId(value, key) {
  if (value && typeof value === "object") {
    return value[key] ?? value.id ?? "";
  }

  return value ?? "";
}

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

function FormField({
  label,
  required = false,
  helperText,
  children,
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-[#302725]">
        {label}
        {required && (
          <span className="ml-1 text-[#C83214]">*</span>
        )}
      </label>

      {children}

      {helperText && (
        <p className="text-xs text-[#89817D]">
          {helperText}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-[#E5E0DC] bg-white px-4 py-3 text-sm text-[#302725] outline-none transition placeholder:text-[#AAA29D] focus:border-[#C83214] focus:ring-2 focus:ring-[#C83214]/10 disabled:cursor-not-allowed disabled:bg-[#F4F2F0]";

const selectClass =
  "w-full rounded-xl border border-[#E5E0DC] bg-white px-4 py-3 text-sm text-[#302725] outline-none focus:border-[#C83214] focus:ring-2 focus:ring-[#C83214]/10 disabled:cursor-not-allowed disabled:bg-[#F4F2F0] disabled:text-[#A49B96]";

function StatusBadge({ expired }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        expired
          ? "bg-[#F4ECE9] text-[#A23B27]"
          : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {expired ? "Deadline Passed" : "Accepting Until Deadline"}
    </span>
  );
}

function EmptyState({ searching }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DED7D2] bg-white px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4EFEC] text-[#A58B80]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          className="h-7 w-7"
        >
          <rect x="3" y="7" width="18" height="14" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      </div>

      <h3 className="mt-4 text-base font-semibold text-[#302725]">
        {searching ? "No matching jobs found" : "No jobs posted yet"}
      </h3>

      <p className="mt-2 max-w-sm text-sm text-[#89817D]">
        {searching
          ? "Try changing your search keywords."
          : "Click Create Job to publish your first job opportunity."}
      </p>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function PostJob() {
  // FORM
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);

  // MASTER DATA
  const [skillsData, setSkillsData] = useState([]);
  const [qualificationsData, setQualificationsData] = useState([]);
  const [categoriesData, setCategoriesData] = useState([]);
  const [subcategoriesData, setSubcategoriesData] = useState([]);

  // JOBS
  const [jobsData, setJobsData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedJobId, setExpandedJobId] = useState(null);

  // SEARCH
  const [skillsSearch, setSkillsSearch] = useState("");
  const [qualificationsSearch, setQualificationsSearch] = useState("");

  // LOADING
  const [loadingMasterData, setLoadingMasterData] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingJobId, setDeletingJobId] = useState(null);

  // MESSAGES
  const [masterDataError, setMasterDataError] = useState("");
  const [jobsError, setJobsError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // ==========================================================
  // MASTER DATA LOADING
  // ==========================================================

  async function loadMasterData() {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      throw new Error(
        "Authentication token not found. Please login again."
      );
    }

    const [
      skills,
      qualifications,
      categories,
      subcategories,
    ] = await Promise.all([
      fetchMasterData("skills/", token),
      fetchMasterData("qualifications/", token),
      fetchMasterData("job-categories/", token),
      fetchMasterData("job-subcategories/", token),
    ]);

    setSkillsData(skills);
    setQualificationsData(qualifications);
    setCategoriesData(categories);
    setSubcategoriesData(subcategories);
    setMasterDataError("");
  }

  // ==========================================================
  // JOB LIST LOADING
  // ==========================================================

  async function refreshJobs(token) {
    const payload = await apiRequest("/jobs/", token);
    const jobs = extractList(payload);

    setJobsData(jobs);
    setJobsError("");

    return jobs;
  }

  async function loadJobs() {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      throw new Error(
        "Authentication token not found. Please login again."
      );
    }

    await refreshJobs(token);
  }

  // ==========================================================
  // INITIAL LOADING
  // ==========================================================

  useEffect(() => {
    let isMounted = true;

    async function initialize() {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setMasterDataError(
          "Authentication token not found. Please login again."
        );
        setJobsError(
          "Authentication token not found. Please login again."
        );
        setLoadingMasterData(false);
        setLoadingJobs(false);
        return;
      }

      const masterPromise = loadMasterData()
        .catch((error) => {
          if (isMounted) {
            setMasterDataError(error.message);
          }
        })
        .finally(() => {
          if (isMounted) {
            setLoadingMasterData(false);
          }
        });

      const jobsPromise = loadJobs()
        .catch((error) => {
          if (isMounted) {
            setJobsError(error.message);
          }
        })
        .finally(() => {
          if (isMounted) {
            setLoadingJobs(false);
          }
        });

      await Promise.all([masterPromise, jobsPromise]);
    }

    initialize();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================================
  // MODAL SCROLL LOCK AND ESCAPE KEY
  // ==========================================================

  useEffect(() => {
    if (!isFormOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape" && !submitting) {
        handleCloseForm();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFormOpen, submitting]);

  // ==========================================================
  // FILTER SUBCATEGORIES
  // ==========================================================

  const filteredSubcategories = useMemo(() => {
    if (!formData.category) return [];

    return subcategoriesData.filter(
      (item) =>
        String(getRelationId(item.category, "category_id")) ===
        String(formData.category)
    );
  }, [subcategoriesData, formData.category]);

  // ==========================================================
  // FILTER SKILLS
  // ==========================================================

  const filteredSkills = useMemo(() => {
    const search = skillsSearch.trim().toLowerCase();

    return skillsData.filter((item) =>
      String(item.skill_name || "")
        .toLowerCase()
        .includes(search)
    );
  }, [skillsData, skillsSearch]);

  // ==========================================================
  // FILTER QUALIFICATIONS
  // ==========================================================

  const filteredQualifications = useMemo(() => {
    const search = qualificationsSearch.trim().toLowerCase();

    return qualificationsData.filter((item) =>
      String(item.qualification_name || "")
        .toLowerCase()
        .includes(search)
    );
  }, [qualificationsData, qualificationsSearch]);

  // ==========================================================
  // FILTER JOBS
  // ==========================================================

  const filteredJobs = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return jobsData;

    return jobsData.filter((job) => {
      const searchableText = [
        job.job_title,
        job.job_description,
        job.category_name,
        job.subcategory_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }, [jobsData, searchTerm]);

  // ==========================================================
  // OPEN CREATE FORM
  // ==========================================================

  function handleOpenCreateForm() {
    setFormData({ ...EMPTY_FORM });
    setEditingJobId(null);

    setSkillsSearch("");
    setQualificationsSearch("");

    setFormError("");
    setSuccessMessage("");

    setIsFormOpen(true);
  }

  // ==========================================================
  // CLOSE FORM
  // ==========================================================

  function handleCloseForm() {
    if (submitting) return;

    setIsFormOpen(false);
    setFormData({ ...EMPTY_FORM });
    setEditingJobId(null);

    setSkillsSearch("");
    setQualificationsSearch("");

    setFormError("");
  }

  // ==========================================================
  // FORM HANDLERS
  // ==========================================================

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  }

  function handleCategoryChange(event) {
    const value = event.target.value;

    setFormData((previous) => ({
      ...previous,
      category: value,
      subcategory: "",
    }));

    setFormError("");
  }

  function toggleSelection(field, id) {
    const selectedId = String(id);

    setFormData((previous) => {
      const current = previous[field];

      const updated = current.includes(selectedId)
        ? current.filter((item) => item !== selectedId)
        : [...current, selectedId];

      return {
        ...previous,
        [field]: updated,
      };
    });

    setFormError("");
  }

  // ==========================================================
  // VALIDATION
  // ==========================================================

  function validateForm() {
    if (!formData.job_title.trim()) {
      return "Please enter the job title.";
    }

    if (!formData.job_description.trim()) {
      return "Please enter the job description.";
    }

    if (!formData.category) {
      return "Please select a job category.";
    }

    if (!formData.subcategory) {
      return "Please select a job subcategory.";
    }

    const requiredExp = Number(formData.required_exp);
    const minimumScore = Number(formData.minimum_score);

    if (
      formData.required_exp === "" ||
      !Number.isFinite(requiredExp) ||
      requiredExp < 0 ||
      requiredExp > 999.9
    ) {
      return "Please enter valid required experience.";
    }

    if (
      formData.minimum_score === "" ||
      !Number.isFinite(minimumScore) ||
      minimumScore < 0 ||
      minimumScore > 100
    ) {
      return "Minimum score must be between 0 and 100.";
    }

    if (!formData.due_date) {
      return "Please select the application deadline.";
    }

    if (formData.due_date < getLocalDateString()) {
      return "Application deadline cannot be in the past.";
    }

    return "";
  }

  // ==========================================================
  // RESET FORM
  // ==========================================================

  function resetForm() {
    setFormData({ ...EMPTY_FORM });
    setEditingJobId(null);

    setSkillsSearch("");
    setQualificationsSearch("");

    setFormError("");
  }

  // ==========================================================
  // CREATE / UPDATE JOB
  // ==========================================================

  async function handleSubmit(event) {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    const token = localStorage.getItem("accessToken");

    if (!token) {
      setFormError("Please login again.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        job_title: formData.job_title.trim(),
        job_description: formData.job_description.trim(),
        category: Number(formData.category),
        subcategory: Number(formData.subcategory),
        required_exp: Number(formData.required_exp),
        minimum_score: Number(formData.minimum_score),
        due_date: formData.due_date,
        skills: formData.skills.map(Number),
        qualifications: formData.qualifications.map(Number),
      };

      const isUpdating = Boolean(editingJobId);

      const endpoint = isUpdating
        ? `/jobs/${editingJobId}/`
        : "/jobs/";

      const response = await apiRequest(endpoint, token, {
        method: isUpdating ? "PATCH" : "POST",
        body: payload,
      });

      const fallback = isUpdating
        ? "Job updated successfully."
        : "Job posted successfully.";

      setSuccessMessage(
        getResponseMessage(response, fallback)
      );

      setIsFormOpen(false);
      resetForm();

      try {
        await refreshJobs(token);
      } catch (error) {
        setJobsError(
          "The job was saved, but the job list could not refresh. Please refresh the list."
        );
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      setFormError(
        error.message || "Unable to save job."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // ==========================================================
  // EDIT JOB
  // ==========================================================

  function handleEditJob(job) {
    const jobSkills = Array.isArray(job.skills)
      ? job.skills.map((item) =>
          String(
            typeof item === "object"
              ? item.skill_id
              : item
          )
        )
      : [];

    const jobQualifications = Array.isArray(job.qualifications)
      ? job.qualifications.map((item) =>
          String(
            typeof item === "object"
              ? item.qualification_id
              : item
          )
        )
      : [];

    setFormData({
      job_title: job.job_title || "",
      job_description: job.job_description || "",

      category: String(
        getRelationId(job.category, "category_id") || ""
      ),

      subcategory: String(
        getRelationId(job.subcategory, "subcategory_id") || ""
      ),

      required_exp: String(job.required_exp ?? "0"),
      minimum_score: String(job.minimum_score ?? "0"),

      due_date: job.due_date
        ? String(job.due_date).slice(0, 10)
        : "",

      skills: jobSkills,
      qualifications: jobQualifications,
    });

    setEditingJobId(job.job_id);

    setSkillsSearch("");
    setQualificationsSearch("");

    setFormError("");
    setSuccessMessage("");

    setIsFormOpen(true);
  }

  // ==========================================================
  // DELETE JOB
  // ==========================================================

  async function handleDeleteJob(job) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${job.job_title}"?\n\nImportant: Deleting this job can also permanently delete its associated applications because the backend uses cascading deletion.\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    const token = localStorage.getItem("accessToken");

    if (!token) {
      setJobsError("Please login again.");
      return;
    }

    setDeletingJobId(job.job_id);
    setJobsError("");
    setSuccessMessage("");

    try {
      const response = await apiRequest(
        `/jobs/${job.job_id}/`,
        token,
        { method: "DELETE" }
      );

      setJobsData((previous) =>
        previous.filter(
          (item) => String(item.job_id) !== String(job.job_id)
        )
      );

      setSuccessMessage(
        getResponseMessage(response, "Job deleted successfully.")
      );

      if (String(expandedJobId) === String(job.job_id)) {
        setExpandedJobId(null);
      }

      if (String(editingJobId) === String(job.job_id)) {
        handleCloseForm();
      }
    } catch (error) {
      setJobsError(
        error.message || "Unable to delete this job."
      );
    } finally {
      setDeletingJobId(null);
    }
  }

  // ==========================================================
  // RETRY DATA LOADING
  // ==========================================================

  async function handleRetryMasterData() {
    setLoadingMasterData(true);
    setMasterDataError("");

    try {
      await loadMasterData();
    } catch (error) {
      setMasterDataError(error.message);
    } finally {
      setLoadingMasterData(false);
    }
  }

  async function handleRefreshJobs() {
    setLoadingJobs(true);
    setJobsError("");

    try {
      await loadJobs();
    } catch (error) {
      setJobsError(error.message);
    } finally {
      setLoadingJobs(false);
    }
  }

  // ==========================================================
  // JOB DETAILS
  // ==========================================================

  function toggleJobDetails(jobId) {
    setExpandedJobId((previous) =>
      String(previous) === String(jobId) ? null : jobId
    );
  }

  // ==========================================================
  // LOADING SCREEN
  // ==========================================================

  if (loadingJobs && loadingMasterData) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E8E2DE] border-t-[#C83214]" />

          <p className="mt-4 text-sm font-medium text-[#766D68]">
            Loading job management...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // MAIN UI
  // ==========================================================

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 pb-12">

      {/* ================================================== */}
      {/* PAGE HEADER */}
      {/* ================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C83214]">
            HR Workspace
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#281E1C] sm:text-3xl">
            Job Management
          </h1>

          <p className="mt-2 text-sm text-[#817873]">
            Create, view, update and manage your job opportunities.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateForm}
          disabled={loadingMasterData || Boolean(masterDataError)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#281E1C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#493733] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>

          Create Job
        </button>
      </div>

      {/* ================================================== */}
      {/* SUCCESS MESSAGE */}
      {/* ================================================== */}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            ✓
          </span>

          <div>
            <p className="font-semibold text-emerald-800">
              Success
            </p>

            <p className="mt-1 text-sm text-emerald-700">
              {successMessage}
            </p>
          </div>
        </div>
      )}

      {/* MASTER DATA ERROR */}

      {masterDataError && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-red-800">
              Unable to load master data
            </p>

            <p className="mt-1 text-sm text-red-700">
              {masterDataError}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRetryMasterData}
            disabled={loadingMasterData}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* JOB LIST ERROR */}

      {jobsError && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="break-words text-sm text-red-700">
            {jobsError}
          </p>

          <button
            type="button"
            onClick={handleRefreshJobs}
            disabled={loadingJobs}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            Try Again
          </button>
        </div>
      )}

      {/* ================================================== */}
      {/* JOB SUMMARY CARDS */}
      {/* ================================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-[#EAE5E1] bg-white p-5">
          <p className="text-sm text-[#817873]">
            Total Jobs Posted
          </p>

          <p className="mt-2 text-3xl font-bold tabular-nums text-[#281E1C]">
            {jobsData.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE5E1] bg-white p-5">
          <p className="text-sm text-[#817873]">
            Accepting Applications Until Deadline
          </p>

          <p className="mt-2 text-3xl font-bold tabular-nums text-emerald-700">
            {
              jobsData.filter(
                (job) =>
                  !job.due_date ||
                  job.due_date >= getLocalDateString()
              ).length
            }
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE5E1] bg-white p-5">
          <p className="text-sm text-[#817873]">
            Deadline Passed
          </p>

          <p className="mt-2 text-3xl font-bold tabular-nums text-[#A23B27]">
            {
              jobsData.filter(
                (job) =>
                  job.due_date &&
                  job.due_date < getLocalDateString()
              ).length
            }
          </p>
        </div>
      </div>

      {/* ================================================== */}
      {/* JOB LISTING */}
      {/* ================================================== */}

      <section className="space-y-5">

        {/* LIST HEADER */}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#281E1C]">
              Your Posted Jobs
            </h2>

            <p className="mt-1 text-sm text-[#817873]">
              View and manage all jobs created by your HR account.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefreshJobs}
            disabled={loadingJobs}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DED7D2] bg-white px-4 py-2.5 text-sm font-semibold text-[#625954] transition hover:bg-[#F8F6F4] disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className={`h-4 w-4 ${loadingJobs ? "animate-spin" : ""}`}
            >
              <path d="M20 7v5h-5" />
              <path d="M4 17v-5h5" />
              <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
            </svg>

            Refresh Jobs
          </button>
        </div>

        {/* SEARCH */}

        <div className="rounded-2xl border border-[#EAE5E1] bg-white p-4">
          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A49B96]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by job title, category or subcategory..."
              className={`${inputClass} pl-12`}
            />
          </div>
        </div>

        {/* JOB LIST */}

        {loadingJobs ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-[#EAE5E1] bg-white">
            <div className="text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#E8E2DE] border-t-[#C83214]" />

              <p className="mt-3 text-sm text-[#817873]">
                Loading your posted jobs...
              </p>
            </div>
          </div>
        ) : filteredJobs.length === 0 ? (
          <EmptyState searching={Boolean(searchTerm.trim())} />
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {filteredJobs.map((job) => {
              const isExpanded =
                String(expandedJobId) === String(job.job_id);

              const isExpired =
                job.due_date &&
                job.due_date < getLocalDateString();

              const skills = Array.isArray(job.skills)
                ? job.skills
                : [];

              const qualifications = Array.isArray(job.qualifications)
                ? job.qualifications
                : [];

              return (
                <article
                  key={job.job_id}
                  className="overflow-hidden rounded-2xl border border-[#EAE5E1] bg-white shadow-[0_4px_20px_rgba(40,30,28,0.03)]"
                >

                  {/* JOB CARD */}

                  <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">

                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#F4EFEC] px-3 py-1 text-xs font-semibold text-[#8C4635]">
                          Job ID: #{job.job_id}
                        </span>

                        <StatusBadge expired={Boolean(isExpired)} />
                      </div>

                      <h3 className="break-words text-lg font-bold text-[#281E1C] sm:text-xl">
                        {job.job_title}
                      </h3>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#817873]">
                        <span>
                          <span className="font-semibold text-[#514743]">
                            Category:
                          </span>{" "}
                          {job.category_name || "Not specified"}
                        </span>

                        <span>
                          <span className="font-semibold text-[#514743]">
                            Subcategory:
                          </span>{" "}
                          {job.subcategory_name || "Not specified"}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl bg-[#F8F6F4] p-3">
                          <p className="text-xs text-[#8A817C]">
                            Experience
                          </p>

                          <p className="mt-1 font-semibold text-[#302725]">
                            {job.required_exp ?? 0} Years
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#F8F6F4] p-3">
                          <p className="text-xs text-[#8A817C]">
                            Minimum Score
                          </p>

                          <p className="mt-1 font-semibold text-[#302725]">
                            {job.minimum_score ?? 0}%
                          </p>
                        </div>

                        <div className="col-span-2 rounded-xl bg-[#F8F6F4] p-3 sm:col-span-1">
                          <p className="text-xs text-[#8A817C]">
                            Application Deadline
                          </p>

                          <p className="mt-1 font-semibold text-[#302725]">
                            {formatDate(job.due_date)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* ACTIONS */}

                    <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col">

                      <button
                        type="button"
                        onClick={() => toggleJobDetails(job.job_id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E2DBD6] px-3 py-2.5 text-xs font-semibold text-[#514743] transition hover:bg-[#F8F6F4] lg:flex-none"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-4 w-4"
                        >
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>

                        {isExpanded ? "Hide Details" : "View Details"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEditJob(job)}
                        disabled={Boolean(deletingJobId)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#C83214]/25 bg-[#FCF5F2] px-3 py-2.5 text-xs font-semibold text-[#A43A25] transition hover:bg-[#F7E9E4] disabled:opacity-50 lg:flex-none"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-4 w-4"
                        >
                          <path d="m16 4 4 4L8 20H4v-4L16 4Z" />
                          <path d="m14 6 4 4" />
                        </svg>

                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job)}
                        disabled={Boolean(deletingJobId)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 lg:flex-none"
                      >
                        {deletingJobId === job.job_id ? (
                          <>
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
                            Deleting...
                          </>
                        ) : (
                          <>
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              className="h-4 w-4"
                            >
                              <path d="M3 6h18" />
                              <path d="m19 6-1 14H6L5 6" />
                              <path d="M10 11v5M14 11v5" />
                              <path d="M9 6V4h6v2" />
                            </svg>

                            Delete
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* EXPANDED DETAILS */}

                  {isExpanded && (
                    <div className="border-t border-[#F0ECE9] bg-[#FCFBFA] p-5 sm:p-6">

                      <div>
                        <h4 className="text-sm font-bold text-[#302725]">
                          Job Description
                        </h4>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-[#716761]">
                          {job.job_description || "No description provided."}
                        </p>
                      </div>

                      <div className="mt-6">
                        <h4 className="text-sm font-bold text-[#302725]">
                          Required Skills
                        </h4>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {skills.length > 0 ? (
                            skills.map((skill, index) => {
                              const skillId =
                                typeof skill === "object"
                                  ? skill.skill_id
                                  : skill;

                              const skillName =
                                typeof skill === "object"
                                  ? skill.skill_name
                                  : `Skill #${skill}`;

                              return (
                                <span
                                  key={skillId ?? index}
                                  className="rounded-lg border border-[#E8DED8] bg-white px-3 py-1.5 text-xs font-medium text-[#795344]"
                                >
                                  {skillName}
                                </span>
                              );
                            })
                          ) : (
                            <p className="text-sm text-[#928984]">
                              No specific skills selected.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-6">
                        <h4 className="text-sm font-bold text-[#302725]">
                          Required Qualifications
                        </h4>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {qualifications.length > 0 ? (
                            qualifications.map((qualification, index) => {
                              const qualificationId =
                                typeof qualification === "object"
                                  ? qualification.qualification_id
                                  : qualification;

                              const qualificationName =
                                typeof qualification === "object"
                                  ? qualification.qualification_name
                                  : `Qualification #${qualification}`;

                              return (
                                <span
                                  key={qualificationId ?? index}
                                  className="rounded-lg border border-[#E2E5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#59674E]"
                                >
                                  {qualificationName}
                                </span>
                              );
                            })
                          ) : (
                            <p className="text-sm text-[#928984]">
                              No specific qualifications selected.
                            </p>
                          )}
                        </div>
                      </div>

                      {job.created_at && (
                        <div className="mt-6 border-t border-[#EEE8E3] pt-4">
                          <p className="text-xs text-[#928984]">
                            Posted on:{" "}
                            <span className="font-semibold text-[#514743]">
                              {formatDate(job.created_at)}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================== */}
      {/* CREATE / EDIT JOB MODAL */}
      {/* ================================================== */}

      {isFormOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17110F]/55 p-3 backdrop-blur-sm sm:p-5"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-form-title"
            className="my-auto flex max-h-[calc(100vh-1.5rem)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#EAE5E1] bg-[#FDFCFB] shadow-2xl sm:max-h-[calc(100vh-2.5rem)]"
          >

            {/* MODAL HEADER */}

            <div className="flex shrink-0 items-center justify-between border-b border-[#EEE8E3] bg-white px-5 py-4 sm:px-7">
              <div>
                <div className="flex items-center gap-2">
                  <h2
                    id="job-form-title"
                    className="text-lg font-bold text-[#281E1C] sm:text-xl"
                  >
                    {editingJobId ? "Update Job" : "Create a New Job"}
                  </h2>

                  {editingJobId && (
                    <span className="rounded-full bg-[#F8ECE8] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C83214]">
                      Editing
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-[#89817D] sm:text-sm">
                  {editingJobId
                    ? "Update the existing job information."
                    : "Enter the details to publish a new job opportunity."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                disabled={submitting}
                aria-label="Close form"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E8E2DE] text-[#766D68] transition hover:bg-[#F5F1EE] disabled:opacity-50"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* MODAL FORM */}

            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >

              {/* SCROLLABLE FORM CONTENT */}

              <div className="flex-1 space-y-7 overflow-y-auto p-5 sm:p-7">

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    {formError}
                  </div>
                )}

                {/* BASIC INFORMATION */}

                <section>
                  <h3 className="mb-5 text-base font-bold text-[#302725]">
                    01. Basic Information
                  </h3>

                  <div className="space-y-5">
                    <FormField label="Job Title" required>
                      <input
                        type="text"
                        name="job_title"
                        value={formData.job_title}
                        onChange={handleChange}
                        placeholder="e.g. Python Backend Developer"
                        maxLength={200}
                        className={inputClass}
                        disabled={submitting}
                      />
                    </FormField>

                    <FormField label="Job Description" required>
                      <textarea
                        name="job_description"
                        value={formData.job_description}
                        onChange={handleChange}
                        placeholder="Describe the role, responsibilities, expectations and requirements..."
                        rows={6}
                        className={`${inputClass} resize-y`}
                        disabled={submitting}
                      />

                      <div className="text-right text-xs text-[#A09893]">
                        {formData.job_description.length} characters
                      </div>
                    </FormField>
                  </div>
                </section>

                <div className="border-t border-[#F0ECE9]" />

                {/* CATEGORY */}

                <section>
                  <h3 className="mb-5 text-base font-bold text-[#302725]">
                    02. Job Classification
                  </h3>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FormField label="Job Category" required>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleCategoryChange}
                        className={selectClass}
                        disabled={submitting}
                      >
                        <option value="">Select category</option>

                        {categoriesData.map((item) => (
                          <option
                            key={item.category_id}
                            value={item.category_id}
                          >
                            {item.category_name}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField label="Job Subcategory" required>
                      <select
                        name="subcategory"
                        value={formData.subcategory}
                        onChange={handleChange}
                        disabled={!formData.category || submitting}
                        className={selectClass}
                      >
                        <option value="">
                          {!formData.category
                            ? "Select a category first"
                            : "Select subcategory"}
                        </option>

                        {filteredSubcategories.map((item) => (
                          <option
                            key={item.subcategory_id}
                            value={item.subcategory_id}
                          >
                            {item.subcategory_name}
                          </option>
                        ))}
                      </select>

                      {formData.category &&
                        filteredSubcategories.length === 0 && (
                          <p className="text-xs text-amber-700">
                            No subcategories are available for this category.
                          </p>
                        )}
                    </FormField>
                  </div>
                </section>

                <div className="border-t border-[#F0ECE9]" />

                {/* SKILLS */}

                <section>
                  <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#302725]">
                        03. Required Skills
                      </h3>

                      <p className="mt-1 text-sm text-[#8A817C]">
                        Select the skills required for this position.
                      </p>
                    </div>

                    <span className="w-fit rounded-full bg-[#F6EFEB] px-3 py-1.5 text-xs font-semibold text-[#A33B25]">
                      {formData.skills.length} selected
                    </span>
                  </div>

                  <input
                    type="text"
                    value={skillsSearch}
                    onChange={(event) => setSkillsSearch(event.target.value)}
                    placeholder="Search skills..."
                    className={inputClass}
                    disabled={submitting}
                  />

                  {filteredSkills.length > 0 ? (
                    <div className="mt-4 grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredSkills.map((item) => {
                        const id = String(item.skill_id);
                        const checked = formData.skills.includes(id);

                        return (
                          <label
                            key={id}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm transition ${
                              checked
                                ? "border-[#C83214]/40 bg-[#FCF5F2] text-[#8D321F]"
                                : "border-[#EEE9E5] bg-white text-[#625954] hover:border-[#D8CCC5]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={submitting}
                              onChange={() => toggleSelection("skills", id)}
                              className="h-4 w-4 accent-[#C83214]"
                            />

                            <span className="min-w-0 break-words">
                              {item.skill_name}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-xl bg-[#F8F6F4] p-4 text-sm text-[#8A817C]">
                      No skills found. Add them through Master Data.
                    </p>
                  )}
                </section>

                <div className="border-t border-[#F0ECE9]" />

                {/* QUALIFICATIONS */}

                <section>
                  <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#302725]">
                        04. Required Qualifications
                      </h3>

                      <p className="mt-1 text-sm text-[#8A817C]">
                        Select the educational qualifications required.
                      </p>
                    </div>

                    <span className="w-fit rounded-full bg-[#F6EFEB] px-3 py-1.5 text-xs font-semibold text-[#A33B25]">
                      {formData.qualifications.length} selected
                    </span>
                  </div>

                  <input
                    type="text"
                    value={qualificationsSearch}
                    onChange={(event) =>
                      setQualificationsSearch(event.target.value)
                    }
                    placeholder="Search qualifications..."
                    className={inputClass}
                    disabled={submitting}
                  />

                  {filteredQualifications.length > 0 ? (
                    <div className="mt-4 grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                      {filteredQualifications.map((item) => {
                        const id = String(item.qualification_id);

                        const checked =
                          formData.qualifications.includes(id);

                        return (
                          <label
                            key={id}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm transition ${
                              checked
                                ? "border-[#C83214]/40 bg-[#FCF5F2] text-[#8D321F]"
                                : "border-[#EEE9E5] bg-white text-[#625954] hover:border-[#D8CCC5]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={submitting}
                              onChange={() =>
                                toggleSelection("qualifications", id)
                              }
                              className="h-4 w-4 accent-[#C83214]"
                            />

                            <span className="min-w-0 break-words">
                              {item.qualification_name}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-xl bg-[#F8F6F4] p-4 text-sm text-[#8A817C]">
                      No qualifications found. Add them through Master Data.
                    </p>
                  )}
                </section>

                <div className="border-t border-[#F0ECE9]" />

                {/* REQUIREMENTS */}

                <section>
                  <h3 className="mb-5 text-base font-bold text-[#302725]">
                    05. Job Requirements
                  </h3>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FormField
                      label="Required Experience (Years)"
                      required
                      helperText="Enter 0 for fresh candidates."
                    >
                      <input
                        type="number"
                        name="required_exp"
                        value={formData.required_exp}
                        onChange={handleChange}
                        min="0"
                        max="999.9"
                        step="0.1"
                        className={inputClass}
                        disabled={submitting}
                      />
                    </FormField>

                    <FormField
                      label="Minimum Matching Score (%)"
                      required
                      helperText="Enter a score between 0 and 100."
                    >
                      <input
                        type="number"
                        name="minimum_score"
                        value={formData.minimum_score}
                        onChange={handleChange}
                        min="0"
                        max="100"
                        step="0.01"
                        className={inputClass}
                        disabled={submitting}
                      />
                    </FormField>
                  </div>
                </section>

                <div className="border-t border-[#F0ECE9]" />

                {/* DEADLINE */}

                <section>
                  <h3 className="mb-5 text-base font-bold text-[#302725]">
                    06. Application Deadline
                  </h3>

                  <div className="max-w-md">
                    <FormField label="Application Due Date" required>
                      <input
                        type="date"
                        name="due_date"
                        value={formData.due_date}
                        onChange={handleChange}
                        min={getLocalDateString()}
                        className={inputClass}
                        disabled={submitting}
                      />
                    </FormField>
                  </div>
                </section>
              </div>

              {/* MODAL FOOTER */}

              <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-[#EEE8E3] bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={submitting}
                  className="rounded-xl border border-[#DED7D2] bg-white px-6 py-3 text-sm font-semibold text-[#625954] transition hover:bg-[#F8F6F4] disabled:opacity-50"
                >
                  Cancel
                </button>

                {editingJobId ? (
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={submitting}
                    className="rounded-xl border border-[#DED7D2] bg-white px-6 py-3 text-sm font-semibold text-[#625954] transition hover:bg-[#F8F6F4] disabled:opacity-50"
                  >
                    Reset Changes
                  </button>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting || Boolean(masterDataError)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#281E1C] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#493733] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      {editingJobId ? "Updating Job..." : "Publishing Job..."}
                    </>
                  ) : (
                    <>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                      >
                        {editingJobId ? (
                          <path d="M20 7L10 17l-5-5" />
                        ) : (
                          <path d="M12 5v14M5 12h14" />
                        )}
                      </svg>

                      {editingJobId ? "Update Job" : "Publish Job"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
