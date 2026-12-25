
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

/* -------------------------------------------------------
   API HELPERS
------------------------------------------------------- */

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
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok || result?.success === false) {
    const message =
      result?.message ||
      result?.detail ||
      (typeof result?.data === "string" ? result.data : null) ||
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
  return [];
};

const getId = (value) => {
  if (value === null || value === undefined) return "";

  if (typeof value === "object") {
    return String(
      value.id ??
        value.pk ??
        value.job_id ??
        value.hr_id ??
        value.skill_id ??
        value.qualification_id ??
        value.category_id ??
        value.subcategory_id ??
        value.user_id ??
        ""
    );
  }

  return String(value);
};

const getJobIdFromRelation = (item) => {
  return getId(item?.job);
};

const getSkillIdFromRelation = (item) => {
  return getId(item?.skill);
};

const getQualificationIdFromRelation = (item) => {
  return getId(item?.qualification);
};

/* -------------------------------------------------------
   SEARCHABLE MULTI SELECT DROPDOWN
------------------------------------------------------- */

function SearchableMultiSelect({
  label,
  placeholder,
  options,
  selectedValues,
  onChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return options;

    return options.filter((option) =>
      option.label.toLowerCase().includes(query)
    );
  }, [options, search]);

  const selectedOptions = useMemo(() => {
    return options.filter((option) =>
      selectedValues.includes(String(option.value))
    );
  }, [options, selectedValues]);

  const toggleOption = (value) => {
    const normalizedValue = String(value);

    const alreadySelected = selectedValues.includes(normalizedValue);

    if (alreadySelected) {
      onChange(
        selectedValues.filter((item) => item !== normalizedValue)
      );
    } else {
      onChange([...selectedValues, normalizedValue]);
    }
  };

  const removeOption = (value) => {
    onChange(
      selectedValues.filter((item) => item !== String(value))
    );
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="mb-2 block text-sm font-semibold text-[#333333]">
        {label}
        <span className="ml-2 text-xs font-normal text-[#999999]">
          ({selectedValues.length} selected)
        </span>
      </label>

      {/* Dropdown Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="flex w-full items-center justify-between rounded-xl border border-[#e7e5e2] bg-white px-4 py-3 text-left text-sm transition hover:border-[#b8b4ae] focus:outline-none focus:ring-2 focus:ring-[#d8d5d0]"
      >
        <span
          className={
            selectedValues.length
              ? "text-[#333333]"
              : "text-[#999999]"
          }
        >
          {selectedValues.length
            ? `${selectedValues.length} item(s) selected`
            : placeholder}
        </span>

        <svg
          className={`h-4 w-4 text-[#777777] transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-30 mt-2 w-full rounded-2xl border border-[#e9e7e4] bg-white p-3 shadow-xl">
          {/* Search */}
          <div className="relative mb-3">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" strokeWidth="2" />
              <path
                d="m16 16 4 4"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              autoFocus
              className="w-full rounded-xl border border-[#e7e5e2] bg-[#faf9f7] py-2.5 pl-9 pr-3 text-sm text-[#333333] outline-none transition placeholder:text-[#aaaaaa] focus:border-[#99938b]"
            />
          </div>

          {/* Options */}
          <div className="max-h-52 space-y-1 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <p className="px-3 py-5 text-center text-sm text-[#999999]">
                No matching options found.
              </p>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = selectedValues.includes(
                  String(option.value)
                );

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => toggleOption(option.value)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      isSelected
                        ? "bg-[#f1f0ed] text-[#222222]"
                        : "text-[#555555] hover:bg-[#f8f7f5]"
                    }`}
                  >
                    <span>{option.label}</span>

                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border text-xs ${
                        isSelected
                          ? "border-[#333333] bg-[#333333] text-white"
                          : "border-[#d5d2ce] bg-white"
                      }`}
                    >
                      {isSelected ? "✓" : ""}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Dropdown Footer */}
          <div className="mt-2 flex items-center justify-between border-t border-[#efeeec] pt-2">
            <span className="text-xs text-[#999999]">
              {filteredOptions.length} option(s)
            </span>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setSearch("");
              }}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#444444] transition hover:bg-[#f1f0ed]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Selected Items */}
      {selectedOptions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selectedOptions.map((option) => (
            <span
              key={option.value}
              className="inline-flex items-center gap-2 rounded-full border border-[#e5e2de] bg-[#f5f4f1] px-3 py-1.5 text-xs font-medium text-[#444444]"
            >
              {option.label}

              <button
                type="button"
                onClick={() => removeOption(option.value)}
                aria-label={`Remove ${option.label}`}
                className="font-bold text-[#888888] transition hover:text-red-600"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   MAIN JOBS COMPONENT
------------------------------------------------------- */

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

  const [editingJobId, setEditingJobId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* -----------------------------------------------------
     FETCH ALL DATA
  ----------------------------------------------------- */

  const fetchAllData = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        jobsResult,
        hrResult,
        usersResult,
        categoriesResult,
        subcategoriesResult,
        skillsResult,
        qualificationsResult,
        jobSkillsResult,
        jobQualificationsResult,
      ] = await Promise.all([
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

      setJobs(getData(jobsResult));
      setHrProfiles(getData(hrResult));
      setUsers(getData(usersResult));

      setCategories(getData(categoriesResult));
      setSubcategories(getData(subcategoriesResult));

      setSkills(getData(skillsResult));
      setQualifications(getData(qualificationsResult));

      setJobSkills(getData(jobSkillsResult));
      setJobQualifications(getData(jobQualificationsResult));
    } catch (err) {
      console.error("Error fetching jobs data:", err);
      setError(err.message || "Unable to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  /* -----------------------------------------------------
     DROPDOWN OPTIONS
  ----------------------------------------------------- */

  const skillOptions = useMemo(() => {
    return skills.map((skill) => ({
      value: String(skill.skill_id),
      label: skill.skill_name,
    }));
  }, [skills]);

  const qualificationOptions = useMemo(() => {
    return qualifications.map((qualification) => ({
      value: String(qualification.qualification_id),
      label: qualification.qualification_name,
    }));
  }, [qualifications]);

  const filteredSubcategories = useMemo(() => {
    if (!form.category_id) return [];

    return subcategories.filter((subcategory) => {
      const categoryId = getId(
        subcategory.category ?? subcategory.category_id
      );

      return categoryId === String(form.category_id);
    });
  }, [subcategories, form.category_id]);

  /* -----------------------------------------------------
     FORM HANDLERS
  ----------------------------------------------------- */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => {
      if (name === "category_id") {
        return {
          ...previous,
          category_id: value,
          subcategory_id: "",
        };
      }

      return {
        ...previous,
        [name]: value,
      };
    });
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingJobId(null);
    setShowForm(false);
  };

  /* -----------------------------------------------------
     HR NAME HELPER
  ----------------------------------------------------- */

  const getHRName = (hr) => {
    const hrId = getId(hr.hr_id ?? hr.id);

    const userId = getId(hr.user);

    const relatedUser = users.find(
      (user) => String(user.user_id) === userId
    );

    return (
      hr.full_name ||
      hr.user_full_name ||
      (typeof hr.user === "object" ? hr.user.full_name : "") ||
      relatedUser?.full_name ||
      `HR #${hrId}`
    );
  };

  /* -----------------------------------------------------
     RELATION SYNCHRONIZATION
  ----------------------------------------------------- */

  const syncJobSkills = async (jobId, selectedSkillIds) => {
    const existingRows = jobSkills.filter(
      (item) => getJobIdFromRelation(item) === String(jobId)
    );

    const existingIds = existingRows.map((item) =>
      getSkillIdFromRelation(item)
    );

    const selectedIds = selectedSkillIds.map(String);

    const rowsToDelete = existingRows.filter(
      (item) => !selectedIds.includes(getSkillIdFromRelation(item))
    );

    const idsToCreate = selectedIds.filter(
      (id) => !existingIds.includes(id)
    );

    await Promise.all([
      ...rowsToDelete.map((item) =>
        apiRequest(`/api/job-skills/${item.job_skill_id}/delete/`, {
          method: "DELETE",
        })
      ),

      ...idsToCreate.map((skillId) =>
        apiRequest("/api/job-skills/create/", {
          method: "POST",
          body: JSON.stringify({
            job_id: Number(jobId),
            skill_id: Number(skillId),
          }),
        })
      ),
    ]);
  };

  const syncJobQualifications = async (
    jobId,
    selectedQualificationIds
  ) => {
    const existingRows = jobQualifications.filter(
      (item) => getJobIdFromRelation(item) === String(jobId)
    );

    const existingIds = existingRows.map((item) =>
      getQualificationIdFromRelation(item)
    );

    const selectedIds = selectedQualificationIds.map(String);

    const rowsToDelete = existingRows.filter(
      (item) =>
        !selectedIds.includes(getQualificationIdFromRelation(item))
    );

    const idsToCreate = selectedIds.filter(
      (id) => !existingIds.includes(id)
    );

    await Promise.all([
      ...rowsToDelete.map((item) =>
        apiRequest(
          `/api/job-qualifications/${item.job_qualification_id}/delete/`,
          {
            method: "DELETE",
          }
        )
      ),

      ...idsToCreate.map((qualificationId) =>
        apiRequest("/api/job-qualifications/create/", {
          method: "POST",
          body: JSON.stringify({
            job_id: Number(jobId),
            qualification_id: Number(qualificationId),
          }),
        })
      ),
    ]);
  };

  /* -----------------------------------------------------
     CREATE / UPDATE JOB
  ----------------------------------------------------- */

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.hr_id) {
      setError("Please select an HR profile.");
      return;
    }

    if (!form.category_id || !form.subcategory_id) {
      setError("Please select a category and subcategory.");
      return;
    }

    if (form.skill_ids.length === 0) {
      setError("Please select at least one skill.");
      return;
    }

    if (form.qualification_ids.length === 0) {
      setError("Please select at least one qualification.");
      return;
    }

    if (Number(form.required_exp) < 0) {
      setError("Required experience cannot be negative.");
      return;
    }

    if (
      Number(form.minimum_score) < 0 ||
      Number(form.minimum_score) > 100
    ) {
      setError("Minimum score must be between 0 and 100.");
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
        // Update existing job
        await apiRequest(`/api/jobs/${editingJobId}/update/`, {
          method: "PATCH",
          body: JSON.stringify(jobPayload),
        });

        // Synchronize selected skills and qualifications
        await syncJobSkills(editingJobId, form.skill_ids);

        await syncJobQualifications(
          editingJobId,
          form.qualification_ids
        );

        setSuccess("Job updated successfully.");
      } else {
        // Create new job
        const result = await apiRequest("/api/jobs/create/", {
          method: "POST",
          body: JSON.stringify({
            ...jobPayload,
            hr_id: Number(form.hr_id),
          }),
        });

        const newJobId = result?.data?.job_id;

        if (!newJobId) {
          throw new Error(
            "Job was created, but the job ID was not returned by the server."
          );
        }

        try {
          // Create selected job skills
          await Promise.all(
            form.skill_ids.map((skillId) =>
              apiRequest("/api/job-skills/create/", {
                method: "POST",
                body: JSON.stringify({
                  job_id: Number(newJobId),
                  skill_id: Number(skillId),
                }),
              })
            )
          );

          // Create selected job qualifications
          await Promise.all(
            form.qualification_ids.map((qualificationId) =>
              apiRequest("/api/job-qualifications/create/", {
                method: "POST",
                body: JSON.stringify({
                  job_id: Number(newJobId),
                  qualification_id: Number(qualificationId),
                }),
              })
            )
          );
        } catch (relationError) {
          // Roll back the newly created job if relation creation fails
          try {
            await apiRequest(`/api/jobs/${newJobId}/delete/`, {
              method: "DELETE",
            });
          } catch (deleteError) {
            console.error("Job cleanup failed:", deleteError);
          }

          throw relationError;
        }

        setSuccess("Job created successfully.");
      }

      resetForm();
      await fetchAllData();
    } catch (err) {
      console.error("Error saving job:", err);
      setError(err.message || "Unable to save job.");
    } finally {
      setSaving(false);
    }
  };

  /* -----------------------------------------------------
     EDIT JOB
  ----------------------------------------------------- */

  const handleEdit = (job) => {
    const jobId = String(job.job_id);

    const selectedSkillIds = jobSkills
      .filter((item) => getJobIdFromRelation(item) === jobId)
      .map((item) => getSkillIdFromRelation(item));

    const selectedQualificationIds = jobQualifications
      .filter((item) => getJobIdFromRelation(item) === jobId)
      .map((item) => getQualificationIdFromRelation(item));

    setForm({
      hr_id: getId(job.hr_id ?? job.hr),
      job_title: job.job_title || "",
      job_description: job.job_description || "",
      required_exp: String(job.required_exp ?? ""),
      minimum_score: String(job.minimum_score ?? ""),
      due_date: job.due_date || "",
      category_id: getId(job.category),
      subcategory_id: getId(job.subcategory),
      skill_ids: selectedSkillIds,
      qualification_ids: selectedQualificationIds,
    });

    setEditingJobId(job.job_id);
    setShowForm(true);

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /* -----------------------------------------------------
     DELETE JOB
  ----------------------------------------------------- */

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job? Its related skills and qualifications will also be deleted."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/api/jobs/${jobId}/delete/`, {
        method: "DELETE",
      });

      setSuccess("Job deleted successfully.");
      await fetchAllData();
    } catch (err) {
      console.error("Error deleting job:", err);
      setError(err.message || "Unable to delete job.");
    }
  };

  /* -----------------------------------------------------
     RENDER
  ----------------------------------------------------- */

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 text-[#292929] sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#99948d]">
            Admin Dashboard / Recruitment
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-[#292929] sm:text-3xl">
            Job Management
          </h1>

          <p className="mt-2 text-sm text-[#88837d]">
            Create, manage and organize job postings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setForm(INITIAL_FORM);
              setEditingJobId(null);
              setShowForm(true);
              setError("");
              setSuccess("");
            }
          }}
          className="rounded-xl bg-[#292929] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#444444]"
        >
          {showForm ? "Close Form" : "+ Create New Job"}
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Job Form */}
      {showForm && (
        <div className="rounded-3xl border border-[#e9e7e3] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#292929]">
                {editingJobId ? "Update Job" : "Create Job Posting"}
              </h2>

              <p className="mt-1 text-sm text-[#99938c]">
                Enter job information and select its requirements.
              </p>
            </div>

            <span className="rounded-full bg-[#f3f2ef] px-3 py-1.5 text-xs font-semibold text-[#77716a]">
              {editingJobId ? "Edit Mode" : "New Posting"}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* HR + Job Title */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#444444]">
                  HR Profile
                </label>

                <select
                  name="hr_id"
                  value={form.hr_id}
                  onChange={handleChange}
                  required
                  disabled={Boolean(editingJobId)}
                  className="w-full rounded-xl border border-[#e7e5e2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#99938b] disabled:bg-[#f3f2ef]"
                >
                  <option value="">Select HR</option>

                  {hrProfiles.map((hr) => {
                    const hrId = getId(hr.hr_id ?? hr.id);

                    return (
                      <option key={hrId} value={hrId}>
                        {getHRName(hr)}
                      </option>
                    );
                  })}
                </select>

                {editingJobId && (
                  <p className="mt-1.5 text-xs text-[#99938c]">
                    HR ownership cannot be changed here.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#444444]">
                  Job Title
                </label>

                <input
                  type="text"
                  name="job_title"
                  value={form.job_title}
                  onChange={handleChange}
                  placeholder="e.g. Software Engineer"
                  required
                  maxLength={200}
                  className="w-full rounded-xl border border-[#e7e5e2] px-4 py-3 text-sm outline-none transition placeholder:text-[#aaa49d] focus:border-[#99938b]"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#444444]">
                Job Description
              </label>

              <textarea
                name="job_description"
                value={form.job_description}
                onChange={handleChange}
                placeholder="Describe the job responsibilities, requirements and expectations..."
                rows={5}
                required
                className="w-full resize-y rounded-xl border border-[#e7e5e2] px-4 py-3 text-sm outline-none transition placeholder:text-[#aaa49d] focus:border-[#99938b]"
              />
            </div>

            {/* Experience + Score + Due Date */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#444444]">
                  Required Experience (Years)
                </label>

                <input
                  type="number"
                  name="required_exp"
                  value={form.required_exp}
                  onChange={handleChange}
                  placeholder="e.g. 2"
                  min="0"
                  step="0.1"
                  required
                  className="w-full rounded-xl border border-[#e7e5e2] px-4 py-3 text-sm outline-none transition focus:border-[#99938b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#444444]">
                  Minimum Score
                </label>

                <input
                  type="number"
                  name="minimum_score"
                  value={form.minimum_score}
                  onChange={handleChange}
                  placeholder="0 - 100"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-[#e7e5e2] px-4 py-3 text-sm outline-none transition focus:border-[#99938b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#444444]">
                  Application Deadline
                </label>

                <input
                  type="date"
                  name="due_date"
                  value={form.due_date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-[#e7e5e2] px-4 py-3 text-sm outline-none transition focus:border-[#99938b]"
                />
              </div>
            </div>

            {/* Category + Subcategory */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#444444]">
                  Job Category
                </label>

                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-[#e7e5e2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#99938b]"
                >
                  <option value="">Select Category</option>

                  {categories.map((category) => (
                    <option
                      key={category.category_id}
                      value={category.category_id}
                    >
                      {category.category_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#444444]">
                  Job Subcategory
                </label>

                <select
                  name="subcategory_id"
                  value={form.subcategory_id}
                  onChange={handleChange}
                  required
                  disabled={!form.category_id}
                  className="w-full rounded-xl border border-[#e7e5e2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#99938b] disabled:bg-[#f5f4f2]"
                >
                  <option value="">
                    {form.category_id
                      ? "Select Subcategory"
                      : "Select category first"}
                  </option>

                  {filteredSubcategories.map((subcategory) => (
                    <option
                      key={subcategory.subcategory_id}
                      value={subcategory.subcategory_id}
                    >
                      {subcategory.subcategory_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Skills and Qualifications */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <SearchableMultiSelect
                label="Required Skills"
                placeholder="Search and select skills"
                options={skillOptions}
                selectedValues={form.skill_ids}
                onChange={(values) =>
                  setForm((previous) => ({
                    ...previous,
                    skill_ids: values,
                  }))
                }
              />

              <SearchableMultiSelect
                label="Required Qualifications"
                placeholder="Search and select qualifications"
                options={qualificationOptions}
                selectedValues={form.qualification_ids}
                onChange={(values) =>
                  setForm((previous) => ({
                    ...previous,
                    qualification_ids: values,
                  }))
                }
              />
            </div>

            {/* Form Actions */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#efeeec] pt-5 sm:flex-row">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-xl border border-[#e5e2de] px-5 py-3 text-sm font-semibold text-[#555555] transition hover:bg-[#f7f6f3] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#292929] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#444444] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingJobId
                    ? "Update Job"
                    : "Create Job"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Jobs List */}
      <div className="rounded-3xl border border-[#e9e7e3] bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-[#292929]">
              All Jobs
            </h2>

            <p className="mt-1 text-sm text-[#99938c]">
              Manage all job postings in the system.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#f3f2ef] px-4 py-2 text-xs font-semibold text-[#69645e]">
            {jobs.length} Total Jobs
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-[#99938c]">
            Loading jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl bg-[#faf9f7] px-5 py-14 text-center">
            <p className="text-base font-semibold text-[#444444]">
              No jobs found
            </p>

            <p className="mt-2 text-sm text-[#99938c]">
              Create your first job posting to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => {
              const jobId = String(job.job_id);

              const category = categories.find(
                (item) =>
                  String(item.category_id) === getId(job.category)
              );

              const subcategory = subcategories.find(
                (item) =>
                  String(item.subcategory_id) ===
                  getId(job.subcategory)
              );

              const selectedJobSkills = jobSkills
                .filter(
                  (item) => getJobIdFromRelation(item) === jobId
                )
                .map((item) => {
                  const skillId = getSkillIdFromRelation(item);

                  return (
                    skills.find(
                      (skill) => String(skill.skill_id) === skillId
                    )?.skill_name || item.skill_name || `Skill #${skillId}`
                  );
                });

              const selectedJobQualifications = jobQualifications
                .filter(
                  (item) => getJobIdFromRelation(item) === jobId
                )
                .map((item) => {
                  const qualificationId =
                    getQualificationIdFromRelation(item);

                  return (
                    qualifications.find(
                      (qualification) =>
                        String(qualification.qualification_id) ===
                        qualificationId
                    )?.qualification_name ||
                    item.qualification_name ||
                    `Qualification #${qualificationId}`
                  );
                });

              const hrProfile = hrProfiles.find(
                (hr) =>
                  getId(hr.hr_id ?? hr.id) ===
                  getId(job.hr_id ?? job.hr)
              );

              return (
                <div
                  key={job.job_id}
                  className="rounded-2xl border border-[#eceae6] bg-white p-5 transition hover:border-[#d8d5d0] hover:shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-[#292929]">
                          {job.job_title}
                        </h3>

                        <span className="rounded-full bg-[#f1f0ed] px-2.5 py-1 text-[11px] font-semibold text-[#77716a]">
                          Job #{job.job_id}
                        </span>
                      </div>

                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#77716a]">
                        {job.job_description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-[#f4f3f0] px-3 py-1.5 text-[#625d57]">
                          Category:{" "}
                          {category?.category_name ||
                            job.category_name ||
                            "Not assigned"}
                        </span>

                        <span className="rounded-full bg-[#f4f3f0] px-3 py-1.5 text-[#625d57]">
                          Subcategory:{" "}
                          {subcategory?.subcategory_name ||
                            job.subcategory_name ||
                            "Not assigned"}
                        </span>

                        <span className="rounded-full bg-[#f4f3f0] px-3 py-1.5 text-[#625d57]">
                          Experience: {job.required_exp} years
                        </span>

                        <span className="rounded-full bg-[#f4f3f0] px-3 py-1.5 text-[#625d57]">
                          Minimum Score: {job.minimum_score}
                        </span>

                        <span className="rounded-full bg-[#f4f3f0] px-3 py-1.5 text-[#625d57]">
                          Deadline: {job.due_date}
                        </span>
                      </div>

                      <div className="mt-5 space-y-3">
                        <div>
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#99938c]">
                            Required Skills
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {selectedJobSkills.length > 0 ? (
                              selectedJobSkills.map((name, index) => (
                                <span
                                  key={`${name}-${index}`}
                                  className="rounded-full border border-[#e7e5e2] px-3 py-1.5 text-xs text-[#555555]"
                                >
                                  {name}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-[#99938c]">
                                No skills assigned
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#99938c]">
                            Required Qualifications
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {selectedJobQualifications.length > 0 ? (
                              selectedJobQualifications.map(
                                (name, index) => (
                                  <span
                                    key={`${name}-${index}`}
                                    className="rounded-full border border-[#e7e5e2] px-3 py-1.5 text-xs text-[#555555]"
                                  >
                                    {name}
                                  </span>
                                )
                              )
                            ) : (
                              <span className="text-xs text-[#99938c]">
                                No qualifications assigned
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-xs text-[#99938c]">
                        Posted by:{" "}
                        {hrProfile ? getHRName(hrProfile) : "HR"}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 gap-2 lg:flex-col">
                      <button
                        type="button"
                        onClick={() => handleEdit(job)}
                        className="rounded-xl border border-[#dedbd6] px-4 py-2.5 text-xs font-semibold text-[#444444] transition hover:bg-[#f4f3f0]"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(job.job_id)}
                        className="rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
