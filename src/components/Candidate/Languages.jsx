"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const LANGUAGES_API = `${API_BASE_URL}/api/dashboards/candidate/my-languages/`;

const PROFICIENCY_LEVELS = [
  { value: "basic", label: "Basic" },
  { value: "intermediate", label: "Intermediate" },
  { value: "fluent", label: "Fluent" },
  { value: "native", label: "Native" },
];

// Color-coded proficiency pill styling
const getProficiencyStyle = (level) => {
  switch (String(level || "").toLowerCase()) {
    case "basic":
      return "bg-[#F7F7F8] text-[#6B7280]";
    case "intermediate":
      return "bg-[#EFF6FF] text-[#2563EB]";
    case "fluent":
      return "bg-[#F5F3FF] text-[#7C3AED]";
    case "native":
      return "bg-[#ECFDF5] text-[#16A34A]";
    default:
      return "bg-[#F7F7F8] text-[#6B7280]";
  }
};

const Languages = () => {
  const [languages, setLanguages] = useState([]);
  const [languageOptions, setLanguageOptions] = useState([]);
  const [languageId, setLanguageId] = useState("");
  const [proficiency, setProficiency] = useState("intermediate");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // GET: Fetch candidate languages
  const fetchLanguages = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(LANGUAGES_API, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch languages.");
      }

      setLanguages(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // GET: Fetch master language options
  const fetchLanguageOptions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/languages/`, {
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch language options.");
      }

      setLanguageOptions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchLanguages();
    fetchLanguageOptions();
  }, []);

  // Reset form
  const resetForm = () => {
    setLanguageId("");
    setProficiency("intermediate");
    setEditingId(null);
  };

  // POST / PATCH
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!languageId && !editingId) {
      setError("Please select a language.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const isEditing = Boolean(editingId);

    const url = isEditing
      ? `${LANGUAGES_API}${editingId}/update/`
      : `${LANGUAGES_API}add/`;

    const payload = {
      proficiency_lvl: proficiency,
    };

    if (!isEditing) {
      payload.language = Number(languageId);
    }

    try {
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.data === "object"
            ? JSON.stringify(result.data)
            : result.message || "Operation failed."
        );
      }

      setMessage(result.message);
      resetForm();
      await fetchLanguages();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit language
  const handleEdit = (language) => {
    setEditingId(language.cand_lang_id);
    setLanguageId(String(language.language));
    setProficiency(language.proficiency_lvl);
    setMessage("");
    setError("");
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this language?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${LANGUAGES_API}${id}/delete/`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete language.");
      }

      setMessage(result.message);
      if (editingId === id) resetForm();
      await fetchLanguages();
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
          Languages
        </span>

        <h2 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#121212]">
          My Languages
        </h2>

        <p className="mt-1.5 text-[13px] text-[#6B7280]">
          Manage your languages and proficiency levels.
        </p>
      </div>

      {/* ==========================================================
          ALERTS
      ========================================================== */}
      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[16px] border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-[11px] font-bold text-white">
            ✓
          </span>
          <span className="flex-1 pt-0.5 text-[12px] font-medium leading-5 text-[#16A34A]">
            {message}
          </span>
          <button
            onClick={() => setMessage("")}
            className="text-[11px] font-medium text-[#16A34A] hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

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
          ADD / UPDATE FORM CARD
      ========================================================== */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7"
      >

        {/* Header row */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#F3F4F6] pb-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
              {editingId ? "Edit" : "Add"}
            </p>

            <h3 className="mt-2 text-[18px] font-bold tracking-[-0.01em] text-[#121212]">
              {editingId ? "Update Language" : "Add New Language"}
            </h3>

            <p className="mt-1 text-[13px] text-[#6B7280]">
              {editingId
                ? "Only proficiency level can be updated — language is fixed."
                : "Select a language and its proficiency level."}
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

        {/* Form fields — 2-column grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">

          {/* Language dropdown */}
          <div>
            <label
              htmlFor="language-select"
              className="mb-2 flex items-center justify-between text-[12px] font-semibold text-[#121212]"
            >
              <span>Language</span>
              {Boolean(editingId) && (
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                  Locked
                </span>
              )}
            </label>

            <select
              id="language-select"
              value={languageId}
              onChange={(e) => setLanguageId(e.target.value)}
              disabled={Boolean(editingId)}
              required={!editingId}
              className="
                w-full cursor-pointer rounded-[14px] border border-transparent
                bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium text-[#121212]
                transition-all duration-200
                hover:border-[#E5E7EB] focus:border-[#C83214] focus:bg-white
                focus:outline-none focus:ring-2 focus:ring-[#C83214]/15
                disabled:cursor-not-allowed disabled:bg-[#F3F4F6]
                disabled:text-[#6B7280] disabled:opacity-80
              "
            >
              <option value="">Select Language</option>

              {languageOptions.map((language) => (
                <option key={language.lang_id} value={language.lang_id}>
                  {language.language_name}
                </option>
              ))}
            </select>
          </div>

          {/* Proficiency dropdown */}
          <div>
            <label
              htmlFor="proficiency-select"
              className="mb-2 block text-[12px] font-semibold text-[#121212]"
            >
              Proficiency Level
            </label>

            <select
              id="proficiency-select"
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value)}
              className="
                w-full cursor-pointer rounded-[14px] border border-transparent
                bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium text-[#121212]
                transition-all duration-200
                hover:border-[#E5E7EB] focus:border-[#C83214] focus:bg-white
                focus:outline-none focus:ring-2 focus:ring-[#C83214]/15
              "
            >
              {PROFICIENCY_LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-[#F3F4F6] pt-5">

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
                {editingId ? "Update Language" : "Add Language"}{" "}
                <span aria-hidden="true">→</span>
              </>
            )}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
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

      {/* ==========================================================
          SAVED LANGUAGES LIST
      ========================================================== */}
      <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7">

        {/* Header row */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#F3F4F6] pb-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
              List
            </p>

            <h3 className="mt-2 text-[18px] font-bold tracking-[-0.01em] text-[#121212]">
              Saved Languages
            </h3>

            <p className="mt-1 text-[13px] text-[#6B7280]">
              All languages added to your profile.
            </p>
          </div>

          {/* Count pill */}
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7F7F8] px-3.5 py-1.5 text-[11px] font-semibold text-[#6B7280] tabular-nums">
            {languages.length}{" "}
            {languages.length === 1 ? "Language" : "Languages"}
          </span>

        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="mt-5 space-y-2.5">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-4 rounded-[18px] bg-[#F7F7F8] p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-11 w-11 animate-pulse rounded-full bg-[#E5E7EB]" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-32 animate-pulse rounded bg-[#E5E7EB]" />
                    <div className="h-2.5 w-20 animate-pulse rounded bg-[#E5E7EB]" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-9 w-20 animate-pulse rounded-full bg-[#E5E7EB]" />
                  <div className="h-9 w-20 animate-pulse rounded-full bg-[#E5E7EB]" />
                </div>
              </div>
            ))}
          </div>
        ) : languages.length === 0 ? (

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
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>

            <p className="mt-4 text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
              No languages added yet
            </p>

            <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-[#6B7280]">
              Add your first language above to complete your profile.
            </p>

          </div>
        ) : (

          /* Language rows */
          <div className="mt-5 space-y-2.5">
            {languages.map((language) => {
              const isBeingEdited = editingId === language.cand_lang_id;

              return (
                <div
                  key={language.cand_lang_id}
                  className={`
                    flex flex-col gap-4 rounded-[18px] bg-[#F7F7F8] p-5
                    transition-all duration-200 hover:bg-[#F3F4F6]
                    sm:flex-row sm:items-center sm:justify-between
                    ${isBeingEdited ? "ring-2 ring-[#C83214]/30" : ""}
                  `}
                >

                  {/* Left: icon + language name */}
                  <div className="flex min-w-0 items-center gap-3.5">

                    {/* Icon circle */}
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0D0D0D] text-white">
                      <svg
                        className="h-4.5 w-4.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
                        {language.language_name}
                      </h4>

                      {/* Proficiency pill */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${getProficiencyStyle(language.proficiency_lvl)}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
                          {language.proficiency_lvl}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: action buttons */}
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">

                    <button
                      type="button"
                      onClick={() => handleEdit(language)}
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
                      type="button"
                      onClick={() => handleDelete(language.cand_lang_id)}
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

export default Languages;