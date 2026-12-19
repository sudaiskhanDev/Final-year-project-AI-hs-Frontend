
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
      const response = await fetch(
        `${API_BASE_URL}/api/skills/`,
        {
          method: "GET",
          headers: getHeaders(),
        }
      );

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
          throw new Error(
            result.message || "Unable to remove skill."
          );
        }
      }

      setSkills((prev) =>
        prev.filter(
          (skill) =>
            skill.candidate_skill_id !== candidateSkillId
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
  const existingSkillIds = skills.map((item) =>
    Number(item.skill)
  );

  const filteredAvailableSkills = availableSkills.filter(
    (item) =>
      !existingSkillIds.includes(Number(item.skill_id))
  );

  return (
    <div className="w-full space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          My Skills
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your professional skills to improve your AI job matching.
        </p>
      </div>

      {/* Messages */}
      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">
          Total Skills Added
        </p>

        <h2 className="mt-2 text-3xl font-bold text-gray-900">
          {skills.length}
        </h2>
      </div>

      {/* Add Skill */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">
          Add New Skill
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Select a skill from the available skills list.
        </p>

        <form
          onSubmit={handleAddSkill}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >
          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Select a skill</option>

            {filteredAvailableSkills.map((skill) => (
              <option
                key={skill.skill_id}
                value={skill.skill_id}
              >
                {skill.skill_name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={adding || !selectedSkill}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {adding ? "Adding..." : "+ Add Skill"}
          </button>
        </form>

        {availableSkills.length === 0 && (
          <p className="mt-3 text-xs text-gray-400">
            No available skills loaded. Please check the master skills API.
          </p>
        )}
      </div>

      {/* Candidate Skills List */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Your Skills
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View and manage your added skills.
            </p>
          </div>

          <button
            onClick={fetchMySkills}
            disabled={loading}
            className="text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">
            Loading your skills...
          </div>
        ) : skills.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-medium text-gray-600">
              No skills added yet.
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Add your first professional skill above.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((item) => (
              <div
                key={item.candidate_skill_id}
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-800">
                    {item.skill_name}
                  </p>
                </div>

                <button
                  onClick={() =>
                    handleDeleteSkill(item.candidate_skill_id)
                  }
                  disabled={
                    deletingId === item.candidate_skill_id
                  }
                  className="shrink-0 rounded-md px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {deletingId === item.candidate_skill_id
                    ? "Removing..."
                    : "Remove"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Skills;
