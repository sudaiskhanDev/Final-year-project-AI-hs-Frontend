
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const Experiences = () => {
  const [experiences, setExperiences] = useState([]);
  const [candidates, setCandidates] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    candidate_id: "",
    company_name: "",
    designation: "",
    start_date: "",
    end_date: "",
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

      const [experiencesRes, candidatesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/experiences/`, {
          headers: getHeaders(),
          credentials: "include",
        }),
        fetch(`${API_BASE_URL}/api/candidate-profiles/`, {
          headers: getHeaders(),
          credentials: "include",
        }),
      ]);

      const [experiencesResult, candidatesResult] = await Promise.all([
        experiencesRes.json(),
        candidatesRes.json(),
      ]);

      if (!experiencesRes.ok) {
        throw new Error(
          experiencesResult.message ||
            "Failed to fetch candidate experiences."
        );
      }

      if (!candidatesRes.ok) {
        throw new Error(
          candidatesResult.message || "Failed to fetch candidates."
        );
      }

      setExperiences(experiencesResult.data || []);
      setCandidates(candidatesResult.data || []);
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
      company_name: "",
      designation: "",
      start_date: "",
      end_date: "",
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
        ? `${API_BASE_URL}/api/experiences/${editingId}/update/`
        : `${API_BASE_URL}/api/experiences/create/`;

      const method = isEditing ? "PATCH" : "POST";

      const body = isEditing
        ? {
            company_name: formData.company_name,
            designation: formData.designation,
            start_date: formData.start_date,
            end_date: formData.end_date || null,
          }
        : {
            candidate_id: formData.candidate_id,
            company_name: formData.company_name,
            designation: formData.designation,
            start_date: formData.start_date,
            end_date: formData.end_date || null,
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
          result.message || "Failed to save candidate experience."
        );
      }

      setMessage(
        isEditing
          ? "Candidate experience updated successfully."
          : "Candidate experience added successfully."
      );

      resetForm();
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      candidate_id: item.candidate,
      company_name: item.company_name || "",
      designation: item.designation || "",
      start_date: item.start_date || "",
      end_date: item.end_date || "",
    });

    setEditingId(item.exp_id);
    setIsEditing(true);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this experience?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/api/experiences/${id}/delete/`,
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
          result.message || "Failed to delete candidate experience."
        );
      }

      setMessage("Candidate experience deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-[#1A1817]">
          Candidate Experiences
        </h2>

        <p className="text-sm text-[#7D7B78] mt-1">
          Manage candidates' professional work experiences.
        </p>
      </div>

      {/* Form */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        <h3 className="text-base font-semibold text-[#1A1817] mb-5">
          {isEditing ? "Update Experience" : "Add Experience"}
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

            {/* Company */}
            <div>
              <label className="block text-sm text-[#7D7B78] mb-2">
                Company Name
              </label>

              <input
                type="text"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
                required
                placeholder="Enter company name"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C]"
              />
            </div>

            {/* Designation */}
            <div>
              <label className="block text-sm text-[#7D7B78] mb-2">
                Designation
              </label>

              <input
                type="text"
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                required
                placeholder="Enter designation"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C]"
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm text-[#7D7B78] mb-2">
                Start Date
              </label>

              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C]"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm text-[#7D7B78] mb-2">
                End Date (Optional)
              </label>

              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C]"
              />
            </div>

          </div>

          <div className="flex gap-3">

            <button
              type="submit"
              className="rounded-full bg-[#281E1C] px-6 py-3 text-sm font-medium text-white hover:bg-[#40312D] transition"
            >
              {isEditing ? "Update Experience" : "Add Experience"}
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

      {/* Experiences Table */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        {loading ? (
          <p className="text-sm text-[#7D7B78]">
            Loading experiences...
          </p>
        ) : (
          <>
            <p className="text-sm text-[#7D7B78] mb-4">
              Total Records: {experiences.length}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">

                <thead>
                  <tr className="border-b border-gray-200 text-[#7D7B78]">
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Company</th>
                    <th className="py-3 px-4">Designation</th>
                    <th className="py-3 px-4">Start Date</th>
                    <th className="py-3 px-4">End Date</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {experiences.map((item) => (
                    <tr
                      key={item.exp_id}
                      className="border-b border-gray-100 text-[#1A1817]"
                    >
                      <td className="py-4 px-4">
                        {item.full_name}
                      </td>

                      <td className="py-4 px-4">
                        {item.company_name}
                      </td>

                      <td className="py-4 px-4">
                        {item.designation}
                      </td>

                      <td className="py-4 px-4">
                        {item.start_date}
                      </td>

                      <td className="py-4 px-4">
                        {item.end_date || "Present"}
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
                            onClick={() => handleDelete(item.exp_id)}
                            className="rounded-full bg-red-50 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-100 transition"
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}

                  {experiences.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="py-8 text-center text-[#7D7B78]"
                      >
                        No candidate experiences found.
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

export default Experiences;
