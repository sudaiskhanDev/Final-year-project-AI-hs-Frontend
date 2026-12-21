"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const QUALIFICATION_API = `${API_BASE_URL}/api/dashboards/candidate/my-qualifications/`;

// Correct Masterdata API URL
const MASTER_QUALIFICATION_API = `${API_BASE_URL}/api/qualifications/`;

const Qqualifications = () => {
  const [qualifications, setQualifications] = useState([]);
  const [masterQualifications, setMasterQualifications] = useState([]);

  const [qualificationId, setQualificationId] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [masterLoading, setMasterLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // GET AUTH TOKEN
  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // FETCH MASTER QUALIFICATIONS FOR DROPDOWN
  const fetchMasterQualifications = async () => {
    try {
      setMasterLoading(true);

      const response = await fetch(MASTER_QUALIFICATION_API, {
        method: "GET",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch qualification options."
        );
      }

      setMasterQualifications(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setMasterLoading(false);
    }
  };

  // FETCH CANDIDATE QUALIFICATIONS
  const fetchQualifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(QUALIFICATION_API, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch qualifications.");
      }

      setQualifications(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // INITIAL API CALLS
  useEffect(() => {
    fetchMasterQualifications();
    fetchQualifications();
  }, []);

  // RESET FORM
  const resetForm = () => {
    setQualificationId("");
    setEditingId(null);
  };

  // POST / PATCH QUALIFICATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!qualificationId) {
      setError("Please select a qualification.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        qualification: Number(qualificationId),
      };

      const url = editingId
        ? `${QUALIFICATION_API}${editingId}/update/`
        : `${QUALIFICATION_API}add/`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const validationErrors = result.data;

        if (validationErrors && typeof validationErrors === "object") {
          const firstError = Object.values(validationErrors)
            .flat()
            .find((message) => typeof message === "string");

          throw new Error(
            firstError || result.message || "Operation failed."
          );
        }

        throw new Error(result.message || "Operation failed.");
      }

      setSuccess(result.message);
      resetForm();

      await fetchQualifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // GET DETAIL + EDIT QUALIFICATION
  const handleEdit = async (cqId) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${QUALIFICATION_API}${cqId}/`, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch qualification details."
        );
      }

      setQualificationId(String(result.data.qualification));
      setEditingId(cqId);
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE QUALIFICATION
  const handleDelete = async (cqId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this qualification?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${QUALIFICATION_API}${cqId}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete qualification."
        );
      }

      setSuccess(result.message);

      if (editingId === cqId) {
        resetForm();
      }

      await fetchQualifications();
    } catch (err) {
      setError(err.message);
    }
  };

  // CANCEL EDIT
  const handleCancelEdit = () => {
    resetForm();
    setError("");
    setSuccess("");
  };

  const isFormDisabled =
    submitting || masterLoading || masterQualifications.length === 0;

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
          Education
        </span>

        <h2 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#121212]">
          My Qualifications
        </h2>

        <p className="mt-1.5 text-[13px] text-[#6B7280]">
          Manage your educational qualifications.
        </p>
      </div>

      {/* ==========================================================
          ALERTS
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

      {success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[16px] border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3"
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

      {/* ==========================================================
          FORM CARD — Add / Update Qualification
      ========================================================== */}
      <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7">

        {/* Header row */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#F3F4F6] pb-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
              {editingId ? "Edit" : "Add"}
            </p>

            <h3 className="mt-2 text-[18px] font-bold tracking-[-0.01em] text-[#121212]">
              {editingId ? "Update Qualification" : "Add New Qualification"}
            </h3>

            <p className="mt-1 text-[13px] text-[#6B7280]">
              {editingId
                ? "Change the qualification and save your update."
                : "Select a qualification from the list to add it to your profile."}
            </p>
          </div>

          {/* Editing mode pill */}
          {editingId && (
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FEF2F2] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C83214]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C83214]" />
              Editing Mode
            </span>
          )}

        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">

          {/* Qualification dropdown */}
          <div>
            <label
              htmlFor="qualification-select"
              className="mb-2 block text-[12px] font-semibold text-[#121212]"
            >
              Select Qualification
            </label>

            <select
              id="qualification-select"
              value={qualificationId}
              onChange={(e) => setQualificationId(e.target.value)}
              required
              disabled={masterLoading || masterQualifications.length === 0}
              className="
                w-full cursor-pointer rounded-[14px] border border-transparent
                bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium text-[#121212]
                transition-all duration-200 hover:border-[#E5E7EB]
                focus:border-[#C83214] focus:bg-white focus:outline-none
                focus:ring-2 focus:ring-[#C83214]/15
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              <option value="">
                {masterLoading
                  ? "Loading qualifications..."
                  : "Select your qualification"}
              </option>

              {masterQualifications.map((item) => (
                <option
                  key={item.qualification_id}
                  value={item.qualification_id}
                >
                  {item.qualification_name}
                </option>
              ))}
            </select>

            {!masterLoading && masterQualifications.length === 0 && (
              <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
                <span>↗</span> No qualification options available.
              </p>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 border-t border-[#F3F4F6] pt-5">

            <button
              type="submit"
              disabled={isFormDisabled}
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
              {submitting ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving...
                </>
              ) : (
                <>
                  {editingId ? "Update Qualification" : "Add Qualification"}{" "}
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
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
          LIST CARD — Educational Qualifications
      ========================================================== */}
      <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7">

        {/* Header row */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#F3F4F6] pb-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
              List
            </p>

            <h3 className="mt-2 text-[18px] font-bold tracking-[-0.01em] text-[#121212]">
              Educational Qualifications
            </h3>

            <p className="mt-1 text-[13px] text-[#6B7280]">
              All qualifications added to your profile.
            </p>
          </div>

          {/* Count pill */}
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7F7F8] px-3.5 py-1.5 text-[11px] font-semibold text-[#6B7280]">
            {qualifications.length}{" "}
            {qualifications.length === 1 ? "Qualification" : "Qualifications"}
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
                    <div className="h-3.5 w-40 animate-pulse rounded bg-[#E5E7EB]" />
                    <div className="h-2.5 w-24 animate-pulse rounded bg-[#E5E7EB]" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-9 w-20 animate-pulse rounded-full bg-[#E5E7EB]" />
                  <div className="h-9 w-20 animate-pulse rounded-full bg-[#E5E7EB]" />
                </div>
              </div>
            ))}
          </div>
        ) : qualifications.length === 0 ? (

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
                <path d="M22 10L12 5 2 10l10 5 10-5z" />
                <path d="M6 12v5c0 1 2 3 6 3s6-2 6-3v-5" />
              </svg>
            </div>

            <p className="mt-4 text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
              No qualifications added yet
            </p>

            <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-[#6B7280]">
              Add your first qualification above to complete your profile.
            </p>

          </div>
        ) : (

          /* Qualification rows */
          <div className="mt-5 space-y-2.5">
            {qualifications.map((qualification) => {
              const isBeingEdited = editingId === qualification.cq_id;

              return (
                <div
                  key={qualification.cq_id}
                  className={`
                    flex flex-col gap-4 rounded-[18px] bg-[#F7F7F8] p-5
                    transition-all duration-200 hover:bg-[#F3F4F6]
                    sm:flex-row sm:items-center sm:justify-between
                    ${
                      isBeingEdited
                        ? "ring-2 ring-[#C83214]/30"
                        : ""
                    }
                  `}
                >

                  {/* Left: icon + qualification name */}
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
                        <path d="M22 10L12 5 2 10l10 5 10-5z" />
                        <path d="M6 12v5c0 1 2 3 6 3s6-2 6-3v-5" />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
                        {qualification.qualification_name}
                      </h4>

                      <p className="mt-0.5 text-[11px] font-medium text-[#9CA3AF] tabular-nums">
                        Qualification ID: #{qualification.qualification}
                      </p>
                    </div>
                  </div>

                  {/* Right: action buttons */}
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">

                    <button
                      type="button"
                      onClick={() => handleEdit(qualification.cq_id)}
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
                      onClick={() => handleDelete(qualification.cq_id)}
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

export default Qqualifications;