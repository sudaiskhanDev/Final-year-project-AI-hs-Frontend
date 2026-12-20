
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const CandidateSkills = () => {
  const [skills, setSkills] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [masterSkills, setMasterSkills] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    candidate_id: "",
    skill_id: "",
  });

  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [skillsRes, candidatesRes, masterSkillsRes] =
        await Promise.all([
          fetch(`${API_BASE_URL}/api/candidate-skills/`, {
            headers: getHeaders(),
            credentials: "include",
          }),
          fetch(`${API_BASE_URL}/api/candidate-profiles/`, {
            headers: getHeaders(),
            credentials: "include",
          }),
          fetch(`${API_BASE_URL}/api/skills/`, {
            headers: getHeaders(),
            credentials: "include",
          }),
        ]);

      const [skillsResult, candidatesResult, masterSkillsResult] =
        await Promise.all([
          skillsRes.json(),
          candidatesRes.json(),
          masterSkillsRes.json(),
        ]);

      if (!skillsRes.ok) {
        throw new Error(
          skillsResult.message || "Failed to fetch candidate skills."
        );
      }

      if (!candidatesRes.ok) {
        throw new Error(
          candidatesResult.message || "Failed to fetch candidates."
        );
      }

      if (!masterSkillsRes.ok) {
        throw new Error(
          masterSkillsResult.message || "Failed to fetch master skills."
        );
      }

      setSkills(skillsResult.data || []);
      setCandidates(candidatesResult.data || []);
      setMasterSkills(masterSkillsResult.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      candidate_id: "",
      skill_id: "",
    });

    setIsEditing(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      const url = isEditing
        ? `${API_BASE_URL}/api/candidate-skills/${editingId}/update/`
        : `${API_BASE_URL}/api/candidate-skills/create/`;

      const method = isEditing ? "PATCH" : "POST";

      const body = isEditing
        ? {
            skill: formData.skill_id,
          }
        : {
            candidate_id: formData.candidate_id,
            skill_id: formData.skill_id,
          };

      const response = await fetch(url, {
        method,
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to save candidate skill."
        );
      }

      setMessage(
        isEditing
          ? "Candidate skill updated successfully."
          : "Candidate skill added successfully."
      );

      resetForm();
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      candidate_id: item.candidate,
      skill_id: item.skill,
    });

    setEditingId(item.candidate_skill_id);
    setIsEditing(true);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this skill?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/api/candidate-skills/${id}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
          credentials: "include",
        }
      );

      const result =
        response.status === 204 ? {} : await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to delete candidate skill."
        );
      }

      setMessage("Candidate skill deleted successfully.");
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-[#1A1817]">
          Candidate Skills
        </h2>

        <p className="text-sm text-[#7D7B78] mt-1">
          Manage skills associated with candidates.
        </p>
      </div>

      {/* Form */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        <h3 className="text-base font-semibold text-[#1A1817] mb-5">
          {isEditing ? "Update Candidate Skill" : "Add Candidate Skill"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Candidate */}
            <div>
              <label className="block text-sm text-[#7D7B78] mb-2">
                Candidate
              </label>

              <select
                name="candidate_id"
                value={formData.candidate_id}
                onChange={handleChange}
                disabled={isEditing}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C] disabled:bg-gray-100"
              >
                <option value="">Select Candidate</option>

                {candidates.map((candidate) => (
                  <option
                    key={candidate.candidate_id}
                    value={candidate.candidate_id}
                  >
                    {candidate.full_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Skill */}
            <div>
              <label className="block text-sm text-[#7D7B78] mb-2">
                Skill
              </label>

              <select
                name="skill_id"
                value={formData.skill_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C]"
              >
                <option value="">Select Skill</option>

                {masterSkills.map((skill) => (
                  <option
                    key={skill.skill_id}
                    value={skill.skill_id}
                  >
                    {skill.skill_name}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="flex gap-3">

            <button
              type="submit"
              className="rounded-full bg-[#281E1C] px-6 py-3 text-sm font-medium text-white hover:bg-[#40312D] transition"
            >
              {isEditing ? "Update Skill" : "Add Skill"}
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-gray-300 px-6 py-3 text-sm text-[#281E1C] hover:bg-gray-100 transition"
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </div>

      {/* Messages */}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {message && (
        <p className="text-sm text-green-700">{message}</p>
      )}

      {/* Skills Table */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        {loading ? (
          <p className="text-sm text-[#7D7B78]">
            Loading skills...
          </p>
        ) : (
          <>
            <p className="text-sm text-[#7D7B78] mb-4">
              Total Records: {skills.length}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">

                <thead>
                  <tr className="border-b border-gray-200 text-[#7D7B78]">
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Skill</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {skills.map((item) => (
                    <tr
                      key={item.candidate_skill_id}
                      className="border-b border-gray-100 text-[#1A1817]"
                    >
                      <td className="py-4 px-4">
                        {item.full_name}
                      </td>

                      <td className="py-4 px-4">
                        {item.skill_name}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex gap-2">

                          <button
                            onClick={() => handleEdit(item)}
                            className="rounded-full bg-[#EAEAE8] px-4 py-2 text-xs font-medium text-[#281E1C] hover:bg-[#DADAD7] transition"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(item.candidate_skill_id)
                            }
                            className="rounded-full bg-red-50 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-100 transition"
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}

                  {skills.length === 0 && (
                    <tr>
                      <td
                        colSpan="3"
                        className="py-8 text-center text-[#7D7B78]"
                      >
                        No candidate skills found.
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </>
        )}

      </div>

    </div>
  );
};

export default CandidateSkills;
