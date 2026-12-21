"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const Experience = () => {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    company_name: "",
    designation: "",
    start_date: "",
    end_date: "",
  });

  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  };

  // Fetch candidate experiences
  const fetchExperiences = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/dashboards/candidate/my-experiences/`,
        {
          method: "GET",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch experiences.");
      }

      setExperiences(
        Array.isArray(result.data)
          ? result.data
          : Array.isArray(result)
          ? result
          : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add / Update experience
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const url = editingId
        ? `${API_BASE_URL}/api/dashboards/candidate/my-experiences/${editingId}/update/`
        : `${API_BASE_URL}/api/dashboards/candidate/my-experiences/add/`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...formData,
          end_date: formData.end_date || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save experience.");
      }

      setFormData({
        company_name: "",
        designation: "",
        start_date: "",
        end_date: "",
      });

      setEditingId(null);
      await fetchExperiences();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit experience
  const handleEdit = (experience) => {
    const id = experience.exp_id ?? experience.id;

    setEditingId(id);

    setFormData({
      company_name: experience.company_name || "",
      designation: experience.designation || "",
      start_date: experience.start_date || "",
      end_date: experience.end_date || "",
    });
  };

  // Delete experience
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this experience?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/dashboards/candidate/my-experiences/${id}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Failed to delete experience.");
      }

      await fetchExperiences();
    } catch (err) {
      setError(err.message);
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="w-full space-y-6">

      {/* ==========================================================
          HEADER
      ========================================================== */}
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
          Work History
        </span>

        <h1 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#121212]">
          Work Experience
        </h1>

        <p className="mt-1.5 text-[13px] text-[#6B7280]">
          Manage your professional work experience.
        </p>
      </div>

      {/* ==========================================================
          ERROR ALERT
      ========================================================== */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[16px] border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3"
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

      {/* ==========================================================
          FORM CARD — Add / Update Experience
      ========================================================== */}
      <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7">

        {/* Header row */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#F3F4F6] pb-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
              {editingId ? "Edit" : "Add"}
            </p>

            <h2 className="mt-2 text-[18px] font-bold tracking-[-0.01em] text-[#121212]">
              {editingId ? "Update Experience" : "Add Experience"}
            </h2>

            <p className="mt-1 text-[13px] text-[#6B7280]">
              {editingId
                ? "Modify the details of your existing role."
                : "Add a new role to your professional history."}
            </p>
          </div>

          {/* Editing Mode pill */}
          {editingId && (
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FEF2F2] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C83214]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C83214]" />
              Editing Mode
            </span>
          )}

        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {/* Company Name */}
            <div>
              <label
                htmlFor="company_name"
                className="mb-2 block text-[12px] font-semibold text-[#121212]"
              >
                Company Name
              </label>

              <input
                id="company_name"
                type="text"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
                placeholder="Enter company name"
                required
                autoComplete="organization"
                className="
                  w-full rounded-[14px] border border-transparent
                  bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium
                  text-[#121212] placeholder:text-[#9CA3AF]
                  transition-all duration-200 hover:border-[#E5E7EB]
                  focus:border-[#C83214] focus:bg-white focus:outline-none
                  focus:ring-2 focus:ring-[#C83214]/15
                "
              />
            </div>

            {/* Designation */}
            <div>
              <label
                htmlFor="designation"
                className="mb-2 block text-[12px] font-semibold text-[#121212]"
              >
                Designation
              </label>

              <input
                id="designation"
                type="text"
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                placeholder="Enter your designation"
                required
                autoComplete="organization-title"
                className="
                  w-full rounded-[14px] border border-transparent
                  bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium
                  text-[#121212] placeholder:text-[#9CA3AF]
                  transition-all duration-200 hover:border-[#E5E7EB]
                  focus:border-[#C83214] focus:bg-white focus:outline-none
                  focus:ring-2 focus:ring-[#C83214]/15
                "
              />
            </div>

            {/* Start Date */}
            <div>
              <label
                htmlFor="start_date"
                className="mb-2 block text-[12px] font-semibold text-[#121212]"
              >
                Start Date
              </label>

              <input
                id="start_date"
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
                className="
                  w-full cursor-pointer rounded-[14px] border border-transparent
                  bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium
                  text-[#121212] transition-all duration-200
                  hover:border-[#E5E7EB] focus:border-[#C83214]
                  focus:bg-white focus:outline-none focus:ring-2
                  focus:ring-[#C83214]/15
                "
              />
            </div>

            {/* End Date */}
            <div>
              <label
                htmlFor="end_date"
                className="mb-2 flex items-center justify-between text-[12px] font-semibold text-[#121212]"
              >
                <span>End Date</span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                  Leave blank if current
                </span>
              </label>

              <input
                id="end_date"
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                className="
                  w-full cursor-pointer rounded-[14px] border border-transparent
                  bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium
                  text-[#121212] transition-all duration-200
                  hover:border-[#E5E7EB] focus:border-[#C83214]
                  focus:bg-white focus:outline-none focus:ring-2
                  focus:ring-[#C83214]/15
                "
              />
            </div>

          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 border-t border-[#F3F4F6] pt-5">

            <button
              type="submit"
              disabled={saving}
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
              {saving ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving...
                </>
              ) : (
                <>
                  {editingId ? "Update Experience" : "Add Experience"}{" "}
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    company_name: "",
                    designation: "",
                    start_date: "",
                    end_date: "",
                  });
                }}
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
            )}

          </div>
        </form>
      </div>

      {/* ==========================================================
          EXPERIENCE LIST — Timeline style
      ========================================================== */}
      <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7">

        {/* Header row */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#F3F4F6] pb-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
              Timeline
            </p>

            <h2 className="mt-2 text-[18px] font-bold tracking-[-0.01em] text-[#121212]">
              Your Experiences
            </h2>

            <p className="mt-1 text-[13px] text-[#6B7280]">
              All roles added to your profile, newest first.
            </p>
          </div>

          {/* Count pill */}
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7F7F8] px-3.5 py-1.5 text-[11px] font-semibold text-[#6B7280] tabular-nums">
            {experiences.length}{" "}
            {experiences.length === 1 ? "Role" : "Roles"}
          </span>

        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="mt-5 space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-4 rounded-[18px] bg-[#F7F7F8] p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="h-11 w-11 animate-pulse rounded-full bg-[#E5E7EB]" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-44 animate-pulse rounded bg-[#E5E7EB]" />
                    <div className="h-3 w-32 animate-pulse rounded bg-[#E5E7EB]" />
                    <div className="h-2.5 w-40 animate-pulse rounded bg-[#E5E7EB]" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-9 w-20 animate-pulse rounded-full bg-[#E5E7EB]" />
                  <div className="h-9 w-20 animate-pulse rounded-full bg-[#E5E7EB]" />
                </div>
              </div>
            ))}
          </div>
        ) : experiences.length === 0 ? (

          /* Empty state */
          <div className="mt-5 rounded-[18px] border-2 border-dashed border-[#E5E7EB] bg-[#F7F7F8] px-6 py-12 text-center">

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
                <rect x="2" y="7" width="20" height="14" rx="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>

            <p className="mt-4 text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
              No experience added yet
            </p>

            <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-[#6B7280]">
              Add your first role above to build your professional timeline.
            </p>

          </div>
        ) : (

          /* Experience timeline rows */
          <div className="mt-5 space-y-2.5">
            {experiences.map((experience) => {
              const id = experience.exp_id ?? experience.id;
              const isBeingEdited = editingId === id;
              const isCurrent = !experience.end_date;

              return (
                <div
                  key={id}
                  className={`
                    flex flex-col gap-4 rounded-[18px] bg-[#F7F7F8] p-5
                    transition-all duration-200 hover:bg-[#F3F4F6]
                    sm:flex-row sm:items-center sm:justify-between
                    ${isBeingEdited ? "ring-2 ring-[#C83214]/30" : ""}
                  `}
                >

                  {/* Left: icon + role info */}
                  <div className="flex min-w-0 items-start gap-3.5">

                    {/* Icon circle */}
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
                        {experience.designation}
                      </h3>

                      <p className="mt-0.5 truncate text-[13px] font-medium text-[#6B7280]">
                        {experience.company_name}
                      </p>

                      {/* Date range row */}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9CA3AF] tabular-nums">
                          <svg
                            className="h-3 w-3"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="4" width="18" height="18" rx="2" />
                            <path d="M16 2v4M8 2v4M3 10h18" />
                          </svg>
                          {experience.start_date || "N/A"} —{" "}
                          {experience.end_date || "Present"}
                        </span>

                        {isCurrent && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#16A34A]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                            Current
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: action buttons */}
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">

                    <button
                      onClick={() => handleEdit(experience)}
                      className="
                        inline-flex items-center gap-1.5 rounded-full
                        border border-[#E5E7EB] bg-white px-4 py-2
                        text-[12px] font-medium text-[#121212]
                        shadow-sm transition-all duration-200
                        hover:bg-white hover:-translate-y-0.5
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
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(id)}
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

    </div>
  );
};

export default Experience;