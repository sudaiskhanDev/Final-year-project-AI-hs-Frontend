
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const CandidateLanguages = () => {
  const [languages, setLanguages] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [masterLanguages, setMasterLanguages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const initialForm = {
    candidate_id: "",
    lang_id: "",
    proficiency_lvl: "intermediate",
  };

  const [formData, setFormData] = useState(initialForm);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    "Content-Type": "application/json",
  });

  // Fetch all required data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [languageRes, candidateRes, masterRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/candidate-languages/`, {
          headers: getHeaders(),
          credentials: "include",
        }),

        fetch(`${API_BASE_URL}/api/candidate-profiles/`, {
          headers: getHeaders(),
          credentials: "include",
        }),

        fetch(`${API_BASE_URL}/api/languages/`, {
          headers: getHeaders(),
          credentials: "include",
        }),
      ]);

      const languageData = await languageRes.json();
      const candidateData = await candidateRes.json();
      const masterData = await masterRes.json();

      if (!languageRes.ok) {
        throw new Error(languageData.message || "Failed to fetch candidate languages.");
      }

      if (!candidateRes.ok) {
        throw new Error(candidateData.message || "Failed to fetch candidates.");
      }

      if (!masterRes.ok) {
        throw new Error(masterData.message || "Failed to fetch master languages.");
      }

      setLanguages(languageData.data || []);
      setCandidates(candidateData.data || []);
      setMasterLanguages(masterData.data || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Open Add Form
  const handleAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Open Edit Form
  const handleEdit = (item) => {
    setEditingId(item.cand_lang_id);

    setFormData({
      candidate_id: item.candidate,
      lang_id: item.language,
      proficiency_lvl: item.proficiency_lvl,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Create / Update
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("accessToken");

      let url;
      let method;
      let payload;

      if (editingId) {
        url = `${API_BASE_URL}/api/candidate-languages/${editingId}/update/`;
        method = "PATCH";

        payload = {
          language: formData.lang_id,
          proficiency_lvl: formData.proficiency_lvl,
        };
      } else {
        url = `${API_BASE_URL}/api/candidate-languages/create/`;
        method = "POST";

        payload = {
          candidate_id: formData.candidate_id,
          lang_id: formData.lang_id,
          proficiency_lvl: formData.proficiency_lvl,
        };
      }

      const response = await fetch(url, {
        method,
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || JSON.stringify(result.data || result)
        );
      }

      setSuccess(
        editingId
          ? "Candidate language updated successfully."
          : "Candidate language added successfully."
      );

      setShowForm(false);
      setEditingId(null);
      setFormData(initialForm);

      await fetchData();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this candidate language?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/api/candidate-languages/${id}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
          credentials: "include",
        }
      );

      const result =
        response.status === 204 ? {} : await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete candidate language.");
      }

      setSuccess("Candidate language deleted successfully.");

      await fetchData();

    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
    setError("");
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#1A1817]">
            Candidate Languages
          </h2>

          <p className="text-sm text-[#7D7B78] mt-1">
            Manage candidates' languages and proficiency levels.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="px-5 py-3 rounded-full bg-[#281E1C] text-white text-sm font-medium hover:bg-[#40312E] transition"
        >
          + Add Language
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-green-50 text-green-700 text-sm">
          {success}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="bg-white/80 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

          <h3 className="text-lg font-semibold text-[#1A1817] mb-5">
            {editingId ? "Update Candidate Language" : "Add Candidate Language"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Candidate */}
            <div>
              <label className="block text-sm font-medium text-[#1A1817] mb-2">
                Select Candidate
              </label>

              <select
                name="candidate_id"
                value={formData.candidate_id}
                onChange={handleChange}
                required={!editingId}
                disabled={!!editingId}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#281E1C] disabled:bg-gray-100"
              >
                <option value="">Select Candidate</option>

                {candidates.map((candidate) => (
                  <option
                    key={candidate.candidate_id}
                    value={candidate.candidate_id}
                  >
                    {candidate.full_name}
                    {candidate.email ? ` (${candidate.email})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-[#1A1817] mb-2">
                Select Language
              </label>

              <select
                name="lang_id"
                value={formData.lang_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
              >
                <option value="">Select Language</option>

                {masterLanguages.map((language) => (
                  <option
                    key={language.lang_id}
                    value={language.lang_id}
                  >
                    {language.language_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Proficiency */}
            <div>
              <label className="block text-sm font-medium text-[#1A1817] mb-2">
                Proficiency Level
              </label>

              <select
                name="proficiency_lvl"
                value={formData.proficiency_lvl}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
              >
                <option value="basic">Basic</option>
                <option value="intermediate">Intermediate</option>
                <option value="fluent">Fluent</option>
                <option value="native">Native</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-full bg-[#281E1C] text-white text-sm font-medium hover:bg-[#40312E] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Language"
                  : "Add Language"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-3 rounded-full bg-[#EAEAE8] text-[#281E1C] text-sm font-medium hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Languages Table */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        {loading ? (
          <p className="text-sm text-[#7D7B78]">
            Loading languages...
          </p>
        ) : (
          <>
            <p className="text-sm text-[#7D7B78] mb-4">
              Total Records: {languages.length}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-[#7D7B78]">
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Language</th>
                    <th className="py-3 px-4">Proficiency Level</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {languages.map((item) => (
                    <tr
                      key={item.cand_lang_id}
                      className="border-b border-gray-100 text-[#1A1817]"
                    >
                      <td className="py-4 px-4">
                        {item.full_name}
                      </td>

                      <td className="py-4 px-4">
                        {item.language_name}
                      </td>

                      <td className="py-4 px-4 capitalize">
                        {item.proficiency_lvl}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="px-4 py-2 rounded-full bg-[#EAEAE8] text-[#281E1C] text-xs font-medium hover:bg-gray-200"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item.cand_lang_id)}
                            className="px-4 py-2 rounded-full bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {languages.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-8 text-center text-[#7D7B78]"
                      >
                        No candidate languages found.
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

export default CandidateLanguages;
