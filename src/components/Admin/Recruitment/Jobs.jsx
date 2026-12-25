
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const INITIAL_FORM = {
  hr_id: "",
  job_title: "",
  job_description: "",
  required_exp: "",
  minimum_score: "",
  due_date: "",
  category_id: "",
  subcategory_id: "",
  skill_ids: [],
  qualification_ids: [],
};

/* =========================================================
   API HELPERS
========================================================= */

const apiRequest = async (endpoint, options = {}) => {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("accessToken")
      : null;

  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const responseText = await response.text();
  let result = {};

  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("Server returned an invalid response. Check the API endpoint.");
  }

  if (!response.ok || result?.success === false) {
    const message =
      result?.message ||
      result?.detail ||
      result?.data ||
      `Request failed with status ${response.status}`;

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }

  return result;
};

const getData = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result?.data?.results)) return result.data.results;
  return [];
};

const getId = (value) => {
  if (value === null || value === undefined) return "";

  if (typeof value === "object") {
    const keys = [
      "id",
      "pk",
      "job_id",
      "hr_id",
      "skill_id",
      "qualification_id",
      "category_id",
      "subcategory_id",
      "user_id",
    ];

    for (const key of keys) {
      if (value[key] !== undefined && value[key] !== null) {
        return String(value[key]);
      }
    }

    return "";
  }

  return String(value);
};

const getJobIdFromRelation = (item) => getId(item?.job ?? item?.job_id);
const getSkillIdFromRelation = (item) => getId(item?.skill ?? item?.skill_id);
const getQualificationIdFromRelation = (item) =>
  getId(item?.qualification ?? item?.qualification_id);

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getDaysUntilDue = (dueDate) => {
  if (!dueDate) return null;

  const due = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(due.getTime())) return null;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  return Math.ceil((due - now) / (1000 * 60 * 60 * 24));
};

/* =========================================================
   ICONS
========================================================= */

const Icon = {
  Plus: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  ),

  Close: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),

  Search: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="m16 16 4 4" />
    </svg>
  ),

  ChevronDown: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  ),

  Check: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  ),

  Edit: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
    </svg>
  ),

  Trash: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  ),

  Alert: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  ),

  Briefcase: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18M10 12v2h4v-2" />
    </svg>
  ),

  Clock: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),

  Tag: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
    </svg>
  ),

  Sparkles: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
    </svg>
  ),

  Eye: (props) => (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.5-7 9.75-7 9.75 7 9.75 7-3.5 7-9.75 7-9.75-7-9.75-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
};

/* =========================================================
   TOAST
========================================================= */

function Toast({ type, message, onClose }) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const isError = type === "error";

  return (
    <div className="fixed right-4 top-4 z-[120] w-full max-w-sm">
      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 shadow-xl backdrop-blur-sm ${
          isError
            ? "border-red-200 bg-red-50/95 text-red-800"
            : "border-emerald-200 bg-emerald-50/95 text-emerald-800"
        }`}
      >
        <div className="mt-0.5">
          {isError ? (
            <Icon.Alert className="h-5 w-5" />
          ) : (
            <Icon.Check className="h-5 w-5" />
          )}
        </div>

        <p className="flex-1 text-sm font-medium leading-5">{message}</p>

        <button type="button" onClick={onClose} aria-label="Close notification">
          <Icon.Close className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   MODAL WRAPPER
========================================================= */

function Modal({ open, onClose, title, subtitle, children, size = "max-w-3xl" }) {
  useEffect(() => {
    if (!open) return;

    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`my-auto flex max-h-[92vh] w-full ${size} flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl`}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <Icon.Close className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

/* =========================================================
   CONFIRM DIALOG
========================================================= */

function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  loading,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Icon.Alert className="h-5 w-5" />
          </div>

          <div className="flex-1">
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   FIELD ERROR
========================================================= */

function FieldError({ message }) {
  if (!message) return null;

  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
      <Icon.Alert className="h-3.5 w-3.5 shrink-0" />
      {message}
    </p>
  );
}

/* =========================================================
   SEARCHABLE MULTI SELECT
========================================================= */

function SearchableMultiSelect({
  label,
  placeholder,
  options,
  selectedValues,
  onChange,
  loading = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return options;

    return options.filter((option) =>
      option.label.toLowerCase().includes(query)
    );
  }, [options, search]);

  const selectedOptions = options.filter((option) =>
    selectedValues.includes(String(option.value))
  );

  const toggleOption = (value) => {
    const normalized = String(value);

    if (selectedValues.includes(normalized)) {
      onChange(selectedValues.filter((item) => item !== normalized));
    } else {
      onChange([...selectedValues, normalized]);
    }
  };

  const selectAll = () => {
    const allValues = filteredOptions.map((item) => String(item.value));
    onChange(Array.from(new Set([...selectedValues, ...allValues])));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700">
        <span>{label}</span>

        {selectedValues.length > 0 && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            {selectedValues.length} selected
          </span>
        )}
      </label>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-left text-sm transition hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
      >
        <span className={selectedValues.length ? "text-slate-900" : "text-slate-400"}>
          {selectedValues.length
            ? `${selectedValues.length} selected`
            : placeholder}
        </span>

        <Icon.ChevronDown
          className={`h-4 w-4 text-slate-400 transition ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-[90] mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 p-2">
            <div className="relative">
              <Icon.Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${label.toLowerCase()}...`}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-400 focus:bg-white"
              />
            </div>
          </div>

          <div className="max-h-52 overflow-y-auto p-1">
            {loading ? (
              <p className="p-4 text-center text-sm text-slate-400">Loading...</p>
            ) : filteredOptions.length === 0 ? (
              <p className="p-4 text-center text-sm text-slate-400">
                No matching options.
              </p>
            ) : (
              filteredOptions.map((option) => {
                const selected = selectedValues.includes(String(option.value));

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => toggleOption(option.value)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                      selected
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{option.label}</span>

                    <span
                      className={`flex h-[18px] w-[18px] items-center justify-center rounded border ${
                        selected
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {selected && <Icon.Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-2">
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Clear all
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={selectAll}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Select all
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setSearch("");
                }}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedOptions.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {selectedOptions.map((option) => (
            <span
              key={option.value}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-1.5 text-xs text-slate-700"
            >
              {option.label}

              <button
                type="button"
                onClick={() =>
                  onChange(
                    selectedValues.filter(
                      (item) => item !== String(option.value)
                    )
                  )
                }
                aria-label={`Remove ${option.label}`}
                className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-800"
              >
                <Icon.Close className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({ label, value, icon: IconComponent }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <IconComponent className="h-4 w-4" />
        </div>
      </div>

      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   FORM SECTION
========================================================= */

function FormSection({ title, children }) {
  return (
    <div>
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </h3>
      {children}
    </div>
  );
}

/* =========================================================
   MAIN JOBS COMPONENT
========================================================= */

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [hrProfiles, setHrProfiles] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [qualifications, setQualifications] = useState([]);
  const [jobSkills, setJobSkills] = useState([]);
  const [jobQualifications, setJobQualifications] = useState([]);

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});

  const [editingJobId, setEditingJobId] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [viewingJob, setViewingJob] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState({ type: "", message: "" });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const notify = (type, message) => setToast({ type, message });
  const clearToast = () => setToast({ type: "", message: "" });

  /* =======================================================
     FETCH DATA
  ======================================================= */

  const fetchAllData = async () => {
    setLoading(true);

    try {
      const results = await Promise.all([
        apiRequest("/api/jobs/"),
        apiRequest("/api/hr-profiles/"),
        apiRequest("/api/users/"),
        apiRequest("/api/job-categories/"),
        apiRequest("/api/job-subcategories/"),
        apiRequest("/api/skills/"),
        apiRequest("/api/qualifications/"),
        apiRequest("/api/job-skills/"),
        apiRequest("/api/job-qualifications/"),
      ]);

      setJobs(getData(results[0]));
      setHrProfiles(getData(results[1]));
      setUsers(getData(results[2]));
      setCategories(getData(results[3]));
      setSubcategories(getData(results[4]));
      setSkills(getData(results[5]));
      setQualifications(getData(results[6]));
      setJobSkills(getData(results[7]));
      setJobQualifications(getData(results[8]));
    } catch (error) {
      console.error("Error fetching jobs data:", error);
      notify("error", error.message || "Unable to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  /* =======================================================
     OPTIONS
  ======================================================= */

  const skillOptions = useMemo(
    () =>
      skills.map((skill) => ({
        value: String(skill.skill_id),
        label: skill.skill_name,
      })),
    [skills]
  );

  const qualificationOptions = useMemo(
    () =>
      qualifications.map((item) => ({
        value: String(item.qualification_id),
        label: item.qualification_name,
      })),
    [qualifications]
  );

  const filteredSubcategories = useMemo(() => {
    if (!form.category_id) return [];

    return subcategories.filter((item) => {
      const categoryId = getId(item.category ?? item.category_id);
      return categoryId === String(form.category_id);
    });
  }, [subcategories, form.category_id]);

  /* =======================================================
     DATA HELPERS
  ======================================================= */

  const getHRName = (hr) => {
    if (!hr) return "HR";

    const userId = getId(hr.user);
    const relatedUser = users.find(
      (user) => String(user.user_id) === userId
    );

    return (
      hr.full_name ||
      hr.user_full_name ||
      (typeof hr.user === "object" ? hr.user.full_name : "") ||
      relatedUser?.full_name ||
      `HR #${getId(hr.hr_id ?? hr.id)}`
    );
  };

  const getJobHR = (job) => {
    const hrId = getId(job.hr ?? job.hr_id);

    return hrProfiles.find(
      (hr) => getId(hr.hr_id ?? hr.id) === hrId
    );
  };

  const getCategoryName = (job) => {
    const categoryId = getId(job.category ?? job.category_id);

    return (
      categories.find(
        (item) => String(item.category_id) === categoryId
      )?.category_name ||
      job.category_name ||
      "Not assigned"
    );
  };

  const getSubcategoryName = (job) => {
    const subcategoryId = getId(job.subcategory ?? job.subcategory_id);

    return (
      subcategories.find(
        (item) => String(item.subcategory_id) === subcategoryId
      )?.subcategory_name ||
      job.subcategory_name ||
      "Not assigned"
    );
  };

  const getJobSkills = (jobId) =>
    jobSkills
      .filter((item) => getJobIdFromRelation(item) === String(jobId))
      .map((item) => {
        const skillId = getSkillIdFromRelation(item);

        return (
          skills.find((skill) => String(skill.skill_id) === skillId)
            ?.skill_name ||
          item.skill_name ||
          `Skill #${skillId}`
        );
      });

  const getJobQualifications = (jobId) =>
    jobQualifications
      .filter((item) => getJobIdFromRelation(item) === String(jobId))
      .map((item) => {
        const qualificationId = getQualificationIdFromRelation(item);

        return (
          qualifications.find(
            (item) =>
              String(item.qualification_id) === qualificationId
          )?.qualification_name ||
          item.qualification_name ||
          `Qualification #${qualificationId}`
        );
      });

  const getJobSkillIds = (jobId) =>
    jobSkills
      .filter((item) => getJobIdFromRelation(item) === String(jobId))
      .map(getSkillIdFromRelation)
      .filter(Boolean);

  const getJobQualificationIds = (jobId) =>
    jobQualifications
      .filter((item) => getJobIdFromRelation(item) === String(jobId))
      .map(getQualificationIdFromRelation)
      .filter(Boolean);

  /* =======================================================
     FILTERED JOBS & STATS
  ======================================================= */

  const filteredJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return jobs;

    return jobs.filter((job) => {
      return (
        (job.job_title || "").toLowerCase().includes(query) ||
        (job.job_description || "").toLowerCase().includes(query) ||
        (job.category_name || "").toLowerCase().includes(query) ||
        (job.subcategory_name || "").toLowerCase().includes(query)
      );
    });
  }, [jobs, searchQuery]);

  const stats = useMemo(() => {
    const active = jobs.filter((job) => {
      const days = getDaysUntilDue(job.due_date);
      return days !== null && days >= 0;
    }).length;

    return {
      total: jobs.length,
      active,
      expired: jobs.length - active,
    };
  }, [jobs]);

  /* =======================================================
     FORM HANDLERS
  ======================================================= */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next[name];
      return next;
    });

    setForm((previous) => {
      if (name === "category_id") {
        return {
          ...previous,
          category_id: value,
          subcategory_id: "",
        };
      }

      return { ...previous, [name]: value };
    });
  };

  const closeFormModal = () => {
    if (saving) return;

    setShowFormModal(false);
    setForm(INITIAL_FORM);
    setFieldErrors({});
    setEditingJobId(null);
  };

  const openCreateModal = () => {
    setForm(INITIAL_FORM);
    setFieldErrors({});
    setEditingJobId(null);
    setShowFormModal(true);
    clearToast();
  };

  const handleEdit = (job) => {
    setForm({
      hr_id: getId(job.hr ?? job.hr_id),
      job_title: job.job_title || "",
      job_description: job.job_description || "",
      required_exp: String(job.required_exp ?? ""),
      minimum_score: String(job.minimum_score ?? ""),
      due_date: job.due_date || "",
      category_id: getId(job.category ?? job.category_id),
      subcategory_id: getId(job.subcategory ?? job.subcategory_id),
      skill_ids: getJobSkillIds(job.job_id),
      qualification_ids: getJobQualificationIds(job.job_id),
    });

    setFieldErrors({});
    setEditingJobId(job.job_id);
    setViewingJob(null);
    setShowFormModal(true);
    clearToast();
  };

  /* =======================================================
     RELATION SYNC
  ======================================================= */

  const syncJobSkills = async (jobId, selectedIds) => {
    const existingRows = jobSkills.filter(
      (item) => getJobIdFromRelation(item) === String(jobId)
    );

    const existingIds = existingRows.map(getSkillIdFromRelation);
    const normalizedSelected = selectedIds.map(String);

    const rowsToDelete = existingRows.filter(
      (item) =>
        !normalizedSelected.includes(getSkillIdFromRelation(item))
    );

    const idsToCreate = normalizedSelected.filter(
      (id) => !existingIds.includes(id)
    );

    for (const item of rowsToDelete) {
      await apiRequest(
        `/api/job-skills/${item.job_skill_id}/delete/`,
        { method: "DELETE" }
      );
    }

    for (const skillId of idsToCreate) {
      await apiRequest("/api/job-skills/create/", {
        method: "POST",
        body: JSON.stringify({
          job_id: Number(jobId),
          skill_id: Number(skillId),
        }),
      });
    }
  };

  const syncJobQualifications = async (jobId, selectedIds) => {
    const existingRows = jobQualifications.filter(
      (item) => getJobIdFromRelation(item) === String(jobId)
    );

    const existingIds = existingRows.map(
      getQualificationIdFromRelation
    );

    const normalizedSelected = selectedIds.map(String);

    const rowsToDelete = existingRows.filter(
      (item) =>
        !normalizedSelected.includes(
          getQualificationIdFromRelation(item)
        )
    );

    const idsToCreate = normalizedSelected.filter(
      (id) => !existingIds.includes(id)
    );

    for (const item of rowsToDelete) {
      await apiRequest(
        `/api/job-qualifications/${item.job_qualification_id}/delete/`,
        { method: "DELETE" }
      );
    }

    for (const qualificationId of idsToCreate) {
      await apiRequest("/api/job-qualifications/create/", {
        method: "POST",
        body: JSON.stringify({
          job_id: Number(jobId),
          qualification_id: Number(qualificationId),
        }),
      });
    }
  };

  /* =======================================================
     VALIDATION
  ======================================================= */

  const validateForm = () => {
    const errors = {};

    if (!editingJobId && !form.hr_id) {
      errors.hr_id = "Please select an HR profile.";
    }

    if (!form.job_title.trim()) {
      errors.job_title = "Job title is required.";
    }

    if (!form.job_description.trim()) {
      errors.job_description = "Job description is required.";
    }

    if (!form.category_id) {
      errors.category_id = "Please select a category.";
    }

    if (!form.subcategory_id) {
      errors.subcategory_id = "Please select a subcategory.";
    }

    if (form.skill_ids.length === 0) {
      errors.skill_ids = "Select at least one skill.";
    }

    if (form.qualification_ids.length === 0) {
      errors.qualification_ids = "Select at least one qualification.";
    }

    if (form.required_exp === "" || Number(form.required_exp) < 0) {
      errors.required_exp = "Must be zero or greater.";
    }

    if (
      form.minimum_score === "" ||
      Number(form.minimum_score) < 0 ||
      Number(form.minimum_score) > 100
    ) {
      errors.minimum_score = "Must be between 0 and 100.";
    }

    if (!form.due_date) {
      errors.due_date = "Please select a deadline.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /* =======================================================
     CREATE / UPDATE JOB
  ======================================================= */

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearToast();

    if (!validateForm()) {
      notify("error", "Please fix the highlighted fields.");
      return;
    }

    setSaving(true);

    const jobPayload = {
      job_title: form.job_title.trim(),
      job_description: form.job_description.trim(),
      required_exp: Number(form.required_exp),
      minimum_score: Number(form.minimum_score),
      due_date: form.due_date,
      category: Number(form.category_id),
      subcategory: Number(form.subcategory_id),
    };

    try {
      if (editingJobId) {
        await apiRequest(`/api/jobs/${editingJobId}/update/`, {
          method: "PATCH",
          body: JSON.stringify(jobPayload),
        });

        await syncJobSkills(editingJobId, form.skill_ids);
        await syncJobQualifications(
          editingJobId,
          form.qualification_ids
        );

        notify("success", "Job updated successfully.");
      } else {
        const result = await apiRequest("/api/jobs/create/", {
          method: "POST",
          body: JSON.stringify({
            ...jobPayload,
            hr_id: Number(form.hr_id),
          }),
        });

        const newJobId = result?.data?.job_id;

        if (!newJobId) {
          throw new Error("Job was created, but its ID was not returned.");
        }

        try {
          for (const skillId of form.skill_ids) {
            await apiRequest("/api/job-skills/create/", {
              method: "POST",
              body: JSON.stringify({
                job_id: Number(newJobId),
                skill_id: Number(skillId),
              }),
            });
          }

          for (const qualificationId of form.qualification_ids) {
            await apiRequest("/api/job-qualifications/create/", {
              method: "POST",
              body: JSON.stringify({
                job_id: Number(newJobId),
                qualification_id: Number(qualificationId),
              }),
            });
          }
        } catch (relationError) {
          try {
            await apiRequest(`/api/jobs/${newJobId}/delete/`, {
              method: "DELETE",
            });
          } catch (deleteError) {
            console.error("Job cleanup failed:", deleteError);
          }

          throw relationError;
        }

        notify("success", "Job created successfully.");
      }

      setShowFormModal(false);
      setForm(INITIAL_FORM);
      setFieldErrors({});
      setEditingJobId(null);

      await fetchAllData();
    } catch (error) {
      console.error("Error saving job:", error);
      notify("error", error.message || "Unable to save job.");
    } finally {
      setSaving(false);
    }
  };

  /* =======================================================
     DELETE JOB
  ======================================================= */

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    clearToast();

    try {
      await apiRequest(`/api/jobs/${deleteTarget.job_id}/delete/`, {
        method: "DELETE",
      });

      notify("success", "Job deleted successfully.");
      setDeleteTarget(null);

      if (
        String(viewingJob?.job_id) === String(deleteTarget.job_id)
      ) {
        setViewingJob(null);
      }

      await fetchAllData();
    } catch (error) {
      console.error("Error deleting job:", error);
      notify("error", error.message || "Unable to delete job.");
    } finally {
      setDeleting(false);
    }
  };

  /* =======================================================
     FORM INPUT COMPONENTS
  ======================================================= */

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200";

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-7 p-5 sm:p-7">
      <FormSection title="Basic Information">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {!editingJobId && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                HR Profile
              </label>

              <select
                name="hr_id"
                value={form.hr_id}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select HR profile</option>

                {hrProfiles.map((hr) => {
                  const hrId = getId(hr.hr_id ?? hr.id);

                  return (
                    <option key={hrId} value={hrId}>
                      {getHRName(hr)}
                    </option>
                  );
                })}
              </select>

              <FieldError message={fieldErrors.hr_id} />
            </div>
          )}

          <div className={editingJobId ? "md:col-span-2" : ""}>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Job Title
            </label>

            <input
              type="text"
              name="job_title"
              value={form.job_title}
              onChange={handleChange}
              placeholder="e.g. Senior Software Engineer"
              maxLength={200}
              className={inputClass}
            />

            <FieldError message={fieldErrors.job_title} />
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Job Description
          </label>

          <textarea
            name="job_description"
            value={form.job_description}
            onChange={handleChange}
            placeholder="Describe responsibilities, requirements and expectations..."
            rows={5}
            className={`${inputClass} resize-y`}
          />

          <FieldError message={fieldErrors.job_description} />
        </div>

        {editingJobId && (
          <p className="mt-3 text-xs text-slate-500">
            HR ownership cannot be changed from this form.
          </p>
        )}
      </FormSection>

      <FormSection title="Requirements">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Experience (Years)
            </label>

            <input
              type="number"
              name="required_exp"
              value={form.required_exp}
              onChange={handleChange}
              min="0"
              step="0.1"
              placeholder="e.g. 2"
              className={inputClass}
            />

            <FieldError message={fieldErrors.required_exp} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Minimum Score
            </label>

            <input
              type="number"
              name="minimum_score"
              value={form.minimum_score}
              onChange={handleChange}
              min="0"
              max="100"
              step="0.01"
              placeholder="0 - 100"
              className={inputClass}
            />

            <FieldError message={fieldErrors.minimum_score} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Application Deadline
            </label>

            <input
              type="date"
              name="due_date"
              value={form.due_date}
              onChange={handleChange}
              className={inputClass}
            />

            <FieldError message={fieldErrors.due_date} />
          </div>
        </div>
      </FormSection>

      <FormSection title="Job Categorization">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Job Category
            </label>

            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Select category</option>

              {categories.map((category) => (
                <option
                  key={category.category_id}
                  value={category.category_id}
                >
                  {category.category_name}
                </option>
              ))}
            </select>

            <FieldError message={fieldErrors.category_id} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Job Subcategory
            </label>

            <select
              name="subcategory_id"
              value={form.subcategory_id}
              onChange={handleChange}
              disabled={!form.category_id}
              className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
            >
              <option value="">
                {form.category_id
                  ? "Select subcategory"
                  : "Select a category first"}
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

            <FieldError message={fieldErrors.subcategory_id} />
          </div>
        </div>
      </FormSection>

      <FormSection title="Skills & Qualifications">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <SearchableMultiSelect
              label="Required Skills"
              placeholder="Search and select skills"
              options={skillOptions}
              selectedValues={form.skill_ids}
              loading={loading}
              onChange={(values) => {
                setForm((previous) => ({
                  ...previous,
                  skill_ids: values,
                }));

                setFieldErrors((previous) => {
                  const next = { ...previous };
                  delete next.skill_ids;
                  return next;
                });
              }}
            />

            <FieldError message={fieldErrors.skill_ids} />
          </div>

          <div>
            <SearchableMultiSelect
              label="Required Qualifications"
              placeholder="Search and select qualifications"
              options={qualificationOptions}
              selectedValues={form.qualification_ids}
              loading={loading}
              onChange={(values) => {
                setForm((previous) => ({
                  ...previous,
                  qualification_ids: values,
                }));

                setFieldErrors((previous) => {
                  const next = { ...previous };
                  delete next.qualification_ids;
                  return next;
                });
              }}
            />

            <FieldError message={fieldErrors.qualification_ids} />
          </div>
        </div>
      </FormSection>

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={closeFormModal}
          disabled={saving}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}

          {saving
            ? "Saving..."
            : editingJobId
            ? "Save Changes"
            : "Create Job"}
        </button>
      </div>
    </form>
  );

  /* =======================================================
     VIEW DETAILS MODAL
  ======================================================= */

  const renderJobDetails = (job) => {
    if (!job) return null;

    const hr = getJobHR(job);
    const skillNames = getJobSkills(job.job_id);
    const qualificationNames = getJobQualifications(job.job_id);
    const daysLeft = getDaysUntilDue(job.due_date);
    const expired = daysLeft !== null && daysLeft < 0;

    return (
      <>
        <div className="space-y-6 p-5 sm:p-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                Job #{job.job_id}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  expired
                    ? "bg-red-50 text-red-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {expired ? "Expired" : "Active"}
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
              {job.job_title}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {getCategoryName(job)} / {getSubcategoryName(job)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Experience",
                value: `${job.required_exp ?? 0} years`,
              },
              {
                label: "Minimum Score",
                value: `${job.minimum_score ?? 0}%`,
              },
              {
                label: "Deadline",
                value: formatDate(job.due_date),
              },
              {
                label: "Days Remaining",
                value:
                  daysLeft === null
                    ? "—"
                    : expired
                    ? "Expired"
                    : daysLeft === 0
                    ? "Today"
                    : `${daysLeft} days`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">
              Job Description
            </h3>

            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
              {job.job_description || "No description provided."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                Required Skills
              </h3>

              <div className="flex flex-wrap gap-2">
                {skillNames.length ? (
                  skillNames.map((name, index) => (
                    <span
                      key={`${name}-${index}`}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {name}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No skills assigned.</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                Required Qualifications
              </h3>

              <div className="flex flex-wrap gap-2">
                {qualificationNames.length ? (
                  qualificationNames.map((name, index) => (
                    <span
                      key={`${name}-${index}`}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {name}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">
                    No qualifications assigned.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Posted By
            </h3>

            <p className="mt-2 text-sm text-slate-700">
              {hr ? getHRName(hr) : "HR"}
            </p>

            {hr?.department && (
              <p className="mt-1 text-xs text-slate-500">
                {hr.department}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:px-7">
          <button
            type="button"
            onClick={() => setViewingJob(null)}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => handleEdit(job)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Icon.Edit className="h-4 w-4" />
            Edit This Job
          </button>
        </div>
      </>
    );
  };

  /* =======================================================
     JOB CARD
  ======================================================= */

  const renderJobCard = (job) => {
    const daysLeft = getDaysUntilDue(job.due_date);
    const expired = daysLeft !== null && daysLeft < 0;
    const skillNames = getJobSkills(job.job_id);
    const hr = getJobHR(job);

    return (
      <article
        key={job.job_id}
        className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Icon.Briefcase className="h-5 w-5" />
          </div>

          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              expired
                ? "bg-red-50 text-red-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {expired ? "Expired" : "Active"}
          </span>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Job #{job.job_id}
          </p>

          <h3 className="mt-1 line-clamp-2 min-h-[3.5rem] text-base font-semibold leading-6 text-slate-900">
            {job.job_title}
          </h3>

          <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-slate-500">
            {job.job_description || "No description available."}
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          <div className="flex items-start gap-2 text-xs text-slate-600">
            <Icon.Tag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />

            <span className="line-clamp-2">
              {getCategoryName(job)} / {getSubcategoryName(job)}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Icon.Clock className="h-3.5 w-3.5 text-slate-400" />
            {job.required_exp ?? 0} years experience
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Icon.Sparkles className="h-3.5 w-3.5 text-slate-400" />
            Minimum score: {job.minimum_score ?? 0}%
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Required Skills
          </p>

          <div className="flex flex-wrap gap-1.5">
            {skillNames.length > 0 ? (
              skillNames.slice(0, 3).map((name, index) => (
                <span
                  key={`${name}-${index}`}
                  className="max-w-full truncate rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600"
                >
                  {name}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">No skills assigned</span>
            )}

            {skillNames.length > 3 && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                +{skillNames.length - 3} more
              </span>
            )}
          </div>
        </div>

        <div className="mt-auto pt-5">
          <div className="mb-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="text-slate-400">Deadline</span>
            <span className="font-semibold text-slate-700">
              {formatDate(job.due_date)}
            </span>
          </div>

          <p className="mb-3 truncate text-xs text-slate-500">
            Posted by{" "}
            <span className="font-semibold text-slate-700">
              {hr ? getHRName(hr) : "HR"}
            </span>
          </p>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setViewingJob(job)}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Icon.Eye className="h-3.5 w-3.5" />
              View
            </button>

            <button
              type="button"
              onClick={() => handleEdit(job)}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-2 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              <Icon.Edit className="h-3.5 w-3.5" />
              Edit
            </button>

            <button
              type="button"
              onClick={() => setDeleteTarget(job)}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50"
            >
              <Icon.Trash className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      </article>
    );
  };

  /* =======================================================
     MAIN RENDER
  ======================================================= */

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Toast
        type={toast.type}
        message={toast.message}
        onClose={clearToast}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete job posting?"
        description={`This will permanently delete "${
          deleteTarget?.job_title || "this job"
        }" along with its related skills and qualifications. This action cannot be undone.`}
        confirmLabel="Delete Job"
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
        loading={deleting}
      />

      {/* CREATE / EDIT MODAL */}
      <Modal
        open={showFormModal}
        onClose={closeFormModal}
        title={editingJobId ? "Edit Job Posting" : "Create New Job"}
        subtitle={
          editingJobId
            ? "Update the job details, category and requirements."
            : "Enter the details to create a new job posting."
        }
        size="max-w-4xl"
      >
        {renderForm()}
      </Modal>

      {/* VIEW DETAILS MODAL */}
      <Modal
        open={Boolean(viewingJob)}
        onClose={() => setViewingJob(null)}
        title="Job Details"
        subtitle="Complete information about this job posting."
        size="max-w-3xl"
      >
        {renderJobDetails(viewingJob)}
      </Modal>

      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <nav className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span>Admin Dashboard</span>
              <span className="text-slate-300">/</span>
              <span>Recruitment</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-900">Jobs</span>
            </nav>

            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Job Management
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Manage, review and organize job postings across your organization.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 active:scale-[0.98]"
          >
            <Icon.Plus className="h-4 w-4" />
            Create New Job
          </button>
        </header>

        {/* STATS */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard
            label="Total Jobs"
            value={stats.total}
            icon={Icon.Briefcase}
          />

          <StatCard
            label="Active Jobs"
            value={stats.active}
            icon={Icon.Sparkles}
          />

          <StatCard
            label="Expired Jobs"
            value={stats.expired}
            icon={Icon.Clock}
          />
        </div>

        {/* JOBS GRID SECTION */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-7">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                All Jobs
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Showing {filteredJobs.length} of {jobs.length} jobs
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Icon.Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search jobs..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-200"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <Icon.Close className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="p-5 sm:p-7">
            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-2xl border border-slate-200 p-5"
                  >
                    <div className="h-10 w-10 rounded-xl bg-slate-100" />
                    <div className="mt-5 h-4 w-2/3 rounded bg-slate-100" />
                    <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                    <div className="mt-2 h-3 w-3/4 rounded bg-slate-100" />
                    <div className="mt-6 h-8 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-16 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <Icon.Briefcase className="h-6 w-6" />
                </div>

                <h3 className="text-base font-semibold text-slate-900">
                  No jobs yet
                </h3>

                <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                  Create your first job posting to start receiving applications.
                </p>

                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  <Icon.Plus className="h-4 w-4" />
                  Create New Job
                </button>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-14 text-center">
                <Icon.Search className="mb-3 h-7 w-7 text-slate-400" />

                <h3 className="text-base font-semibold text-slate-900">
                  No matching jobs
                </h3>

                <p className="mt-1.5 text-sm text-slate-500">
                  Try another search term.
                </p>

                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredJobs.map(renderJobCard)}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
