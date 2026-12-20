
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const CandidateQualifications = () => {
  const [qualifications, setQualifications] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [masterQualifications, setMasterQualifications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const initialForm = {
    candidate_id: "",
    qualification_id: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    "Content-Type": "application/json",
  });

  // Fetch all data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [qualificationRes, candidateRes, masterRes] =
        await Promise.all([
          fetch(`${API_BASE_URL}/api/candidate-qualifications/`, {
            headers: getHeaders(),
            credentials: "include",
          }),

          fetch(`${API_BASE_URL}/api/candidate-profiles/`, {
            headers: getHeaders(),
            credentials: "include",
          }),

          fetch(`${API_BASE_URL}/api/qualifications/`, {
            headers: getHeaders(),
            credentials: "include",
          }),
        ]);

      const qualificationData = await qualificationRes.json();
      const candidateData = await candidateRes.json();
      const masterData = await masterRes.json();

      if (!qualificationRes.ok) {
        throw new Error(
          qualificationData.message ||
            "Failed to fetch candidate qualifications."
        );
      }

      if (!candidateRes.ok) {
        throw new Error(
          candidateData.message || "Failed to fetch candidates."
        );
      }

      if (!masterRes.ok) {
        throw new Error(
          masterData.message || "Failed to fetch master qualifications."
        );
      }

      setQualifications(qualificationData.data || []);
      setCandidates(candidateData.data || []);
      setMasterQualifications(masterData.data || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add form
  const handleAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Edit form
  const handleEdit = (item) => {
    setEditingId(item.cq_id);

    setFormData({
      candidate_id: item.candidate,
      qualification_id: item.qualification,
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

      let url;
      let method;
      let payload;

      if (editingId) {
        url = `${API_BASE_URL}/api/candidate-qualifications/${editingId}/update/`;
        method = "PATCH";

        payload = {
          qualification: formData.qualification_id,
        };
      } else {
        url = `${API_BASE_URL}/api/candidate-qualifications/create/`;
        method = "POST";

        payload = {
          candidate_id: formData.candidate_id,
          qualification_id: formData.qualification_id,
        };
      }

      const response = await fetch(url, {
        method,
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result =
        response.status === 204 ? {} : await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || JSON.stringify(result.data || result)
        );
      }

      setSuccess(
        editingId
          ? "Candidate qualification updated successfully."
          : "Candidate qualification added successfully."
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
      "Are you sure you want to delete this candidate qualification?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/api/candidate-qualifications/${id}/delete/`,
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
          result.message || "Failed to delete qualification."
        );
      }

      setSuccess("Candidate qualification deleted successfully.");

      await fetchData();

    } catch (err) {
      setError(err.message);
    }
  };

  // Cancel form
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
            Candidate Qualifications
          </h2>

          <p className="text-sm text-[#7D7B78] mt-1">
            Manage candidates' educational qualifications.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="px-5 py-3 rounded-full bg-[#281E1C] text-white text-sm font-medium hover:bg-[#40312E] transition"
        >
          + Add Qualification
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
            {editingId
              ? "Update Candidate Qualification"
              : "Add Candidate Qualification"}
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

            {/* Qualification */}
            <div>
              <label className="block text-sm font-medium text-[#1A1817] mb-2">
                Select Qualification
              </label>

              <select
                name="qualification_id"
                value={formData.qualification_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
              >
                <option value="">Select Qualification</option>

                {masterQualifications.map((qualification) => (
                  <option
                    key={qualification.qualification_id}
                    value={qualification.qualification_id}
                  >
                    {qualification.qualification_name}
                  </option>
                ))}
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
                  ? "Update Qualification"
                  : "Add Qualification"}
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

      {/* Qualifications Table */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        {loading ? (
          <p className="text-sm text-[#7D7B78]">
            Loading qualifications...
          </p>
        ) : (
          <>
            <p className="text-sm text-[#7D7B78] mb-4">
              Total Records: {qualifications.length}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-[#7D7B78]">
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Qualification</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {qualifications.map((item) => (
                    <tr
                      key={item.cq_id}
                      className="border-b border-gray-100 text-[#1A1817]"
                    >
                      <td className="py-4 px-4">
                        {item.full_name}
                      </td>

                      <td className="py-4 px-4">
                        {item.qualification_name}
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
                            onClick={() => handleDelete(item.cq_id)}
                            className="px-4 py-2 rounded-full bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {qualifications.length === 0 && (
                    <tr>
                      <td
                        colSpan="3"
                        className="py-8 text-center text-[#7D7B78]"
                      >
                        No candidate qualifications found.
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

export default CandidateQualifications;
