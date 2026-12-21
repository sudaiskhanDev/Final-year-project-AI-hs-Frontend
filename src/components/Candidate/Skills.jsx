"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState("");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getHeaders = () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;

    return {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    };
  };

  // Safely handle JSON and HTML responses
  const parseResponse = async (response) => {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      return await response.json();
    }

    const text = await response.text();

    throw new Error(
      `Server returned a non-JSON response (${response.status}). Check the API endpoint.`
    );
  };

  // Fetch candidate's existing skills
  const fetchMySkills = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/dashboards/candidate/my-skills/`,
        {
          method: "GET",
          headers: getHeaders(),
        }
      );

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch your skills.");
      }

      setSkills(result.data || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch available master skills
  const fetchAvailableSkills = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/skills/`, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch available skills."
        );
      }

      setAvailableSkills(result.data || []);
    } catch (err) {
      console.error("Available skills error:", err);
      setError(err.message || "Unable to load available skills.");
    }
  };

  useEffect(() => {
    fetchMySkills();
    fetchAvailableSkills();
  }, []);

  // Add a skill
  const handleAddSkill = async (e) => {
    e.preventDefault();

    if (!selectedSkill) {
      setError("Please select a skill first.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/api/dashboards/candidate/my-skills/add/`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            skill: Number(selectedSkill),
          }),
        }
      );

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.data?.skill?.[0] ||
            "Unable to add skill."
        );
      }

      await fetchMySkills();

      setSelectedSkill("");
      setMessage("Skill added successfully!");
    } catch (err) {
      setError(err.message || "Unable to add skill.");
    } finally {
      setAdding(false);
    }
  };

  // Delete a candidate skill
  const handleDeleteSkill = async (candidateSkillId) => {
    if (!window.confirm("Are you sure you want to remove this skill?")) {
      return;
    }

    try {
      setDeletingId(candidateSkillId);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/api/dashboards/candidate/my-skills/${candidateSkillId}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (response.status !== 204) {
        const result = await parseResponse(response);

        if (!response.ok) {
          throw new Error(result.message || "Unable to remove skill.");
        }
      }

      setSkills((prev) =>
        prev.filter(
          (skill) => skill.candidate_skill_id !== candidateSkillId
        )
      );

      setMessage("Skill removed successfully!");
    } catch (err) {
      setError(err.message || "Unable to remove skill.");
    } finally {
      setDeletingId(null);
    }
  };

  // Exclude skills already added by candidate
  const existingSkillIds = skills.map((item) => Number(item.skill));

  const filteredAvailableSkills = availableSkills.filter(
    (item) => !existingSkillIds.includes(Number(item.skill_id))
  );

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
          Professional Skills
        </span>

        <h1 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#121212]">
          My Skills
        </h1>

        <p className="mt-1.5 text-[13px] text-[#6B7280]">
          Manage your professional skills to improve your AI job matching.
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
          TOP BENTO: Stat + Add Skill
      ========================================================== */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* TOTAL SKILLS STAT */}
        <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)]">

          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9CA3AF]">
                Total Skills Added
              </p>
              <h2 className="mt-2 text-[32px] font-bold leading-none tabular-nums text-[#121212]">
                {skills.length}
              </h2>
            </div>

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
                <circle cx="12" cy="8" r="6" />
                <path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12" />
              </svg>
            </div>
          </div>

        </div>

        {/* ADD SKILL */}
        <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7 lg:col-span-2">

          <div className="flex items-start justify-between gap-3 border-b border-[#F3F4F6] pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
                Add Skill
              </p>
              <h2 className="mt-2 text-[18px] font-bold tracking-[-0.01em] text-[#121212]">
                Add New Skill
              </h2>
              <p className="mt-1 text-[13px] text-[#6B7280]">
                Select a skill from the available skills list.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAddSkill}
            className="mt-5 flex flex-col gap-2.5 sm:flex-row"
          >
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              aria-label="Select a skill to add"
              className="
                w-full cursor-pointer rounded-[14px] border border-transparent
                bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium text-[#121212]
                transition-all duration-200 hover:border-[#E5E7EB]
                focus:border-[#C83214] focus:bg-white focus:outline-none
                focus:ring-2 focus:ring-[#C83214]/15
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              <option value="">Select a skill</option>

              {filteredAvailableSkills.map((skill) => (
                <option key={skill.skill_id} value={skill.skill_id}>
                  {skill.skill_name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={adding || !selectedSkill}
              className="
                inline-flex shrink-0 items-center justify-center gap-2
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
              {adding ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Adding...
                </>
              ) : (
                <>
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Add Skill
                </>
              )}
            </button>
          </form>

          {availableSkills.length === 0 && (
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              No available skills loaded. Please check the master skills API.
            </p>
          )}

        </div>
      </div>

      {/* ==========================================================
          YOUR SKILLS LIST
      ========================================================== */}
      <div className="rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-7">

        {/* Header row */}
        <div className="flex flex-col gap-3 border-b border-[#F3F4F6] pb-5 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
              Your Skills
            </p>
            <h2 className="mt-2 text-[18px] font-bold tracking-[-0.01em] text-[#121212]">
              Added Skills
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              View and manage your added skills.
            </p>
          </div>

          <button
            onClick={fetchMySkills}
            disabled={loading}
            className="
              inline-flex w-fit items-center gap-1.5 rounded-full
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
        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-9 w-28 animate-pulse rounded-full bg-[#F7F7F8]"
              />
            ))}
          </div>
        ) : skills.length === 0 ? (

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
                <circle cx="12" cy="8" r="6" />
                <path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12" />
              </svg>
            </div>

            <p className="mt-4 text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
              No skills added yet
            </p>

            <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-[#6B7280]">
              Add your first professional skill above to improve your match
              score.
            </p>

          </div>
        ) : (

          /* Skills as pills */
          <div className="mt-5 flex flex-wrap gap-2">
            {skills.map((item) => {
              const isDeleting = deletingId === item.candidate_skill_id;

              return (
                <div
                  key={item.candidate_skill_id}
                  className={`
                    inline-flex items-center gap-2 rounded-full
                    bg-[#F7F7F8] py-1.5 pl-4 pr-1.5
                    transition-all duration-200 hover:bg-[#F3F4F6]
                    ${isDeleting ? "opacity-60" : ""}
                  `}
                >
                  <span className="text-[13px] font-medium text-[#121212]">
                    {item.skill_name}
                  </span>

                  <button
                    onClick={() =>
                      handleDeleteSkill(item.candidate_skill_id)
                    }
                    disabled={isDeleting}
                    aria-label={`Remove ${item.skill_name}`}
                    className="
                      flex h-6 w-6 items-center justify-center rounded-full
                      text-[#9CA3AF] transition-all duration-150
                      hover:bg-[#FEF2F2] hover:text-[#DC2626]
                      disabled:cursor-not-allowed
                    "
                  >
                    {isDeleting ? (
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                    ) : (
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 6 12 12M18 6 6 18" />
                      </svg>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
};

export default Skills;