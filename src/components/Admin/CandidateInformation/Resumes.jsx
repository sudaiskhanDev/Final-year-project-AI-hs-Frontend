
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const Resumes = () => {
  const [resumes, setResumes] = useState([]);
  const [candidates, setCandidates] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    candidate_id: "",
    file_name: "",
    file: null,
  });

  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [resumesRes, candidatesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/resumes/`, {
          headers: getHeaders(),
          credentials: "include",
        }),
        fetch(`${API_BASE_URL}/api/candidate-profiles/`, {
          headers: getHeaders(),
          credentials: "include",
        }),
      ]);

      const [resumesResult, candidatesResult] = await Promise.all([
        resumesRes.json(),
        candidatesRes.json(),
      ]);

      if (!resumesRes.ok) {
        throw new Error(
          resumesResult.message || "Failed to fetch candidate resumes."
        );
      }

      if (!candidatesRes.ok) {
        throw new Error(
          candidatesResult.message || "Failed to fetch candidates."
        );
      }

      setResumes(resumesResult.data || []);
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
    const { name, value, files } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "file" ? files[0] || null : value,
    }));
  };

  const resetForm = () => {
    setFormData({
      candidate_id: "",
      file_name: "",
      file: null,
    });

    setIsEditing(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      const body = new FormData();

      if (!isEditing) {
        body.append("candidate_id", formData.candidate_id);
      }

      if (formData.file) {
        body.append("file", formData.file);
      }

      if (formData.file_name.trim()) {
        body.append("file_name", formData.file_name.trim());
      }

      const url = isEditing
        ? `${API_BASE_URL}/api/resumes/${editingId}/update/`
        : `${API_BASE_URL}/api/resumes/create/`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: getHeaders(),
        credentials: "include",
        body,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to save candidate resume."
        );
      }

      setMessage(
        isEditing
          ? "Candidate resume updated successfully."
          : "Candidate resume uploaded successfully."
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
      file_name: item.file_name || "",
      file: null,
    });

    setEditingId(item.resume_id);
    setIsEditing(true);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resume?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/api/resumes/${id}/delete/`,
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
          result.message || "Failed to delete candidate resume."
        );
      }

      setMessage("Candidate resume deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const getResumeUrl = (filePath) => {
    if (!filePath) return "";

    if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
      return filePath;
    }

    return `${API_BASE_URL}/${filePath.replace(/^\/+/, "")}`;
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-[#1A1817]">
          Candidate Resumes
        </h2>

        <p className="text-sm text-[#7D7B78] mt-1">
          Manage resumes uploaded by registered candidates.
        </p>
      </div>

      {/* Form */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        <h3 className="text-base font-semibold text-[#1A1817] mb-5">
          {isEditing ? "Update Candidate Resume" : "Upload Candidate Resume"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">

          {!isEditing && (
            <div>
              <label className="block text-sm text-[#7D7B78] mb-2">
                Candidate
              </label>

              <select
                name="candidate_id"
                value={formData.candidate_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C]"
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
          )}

          {/* File Name */}
          <div>
            <label className="block text-sm text-[#7D7B78] mb-2">
              File Name
            </label>

            <input
              type="text"
              name="file_name"
              value={formData.file_name}
              onChange={handleChange}
              placeholder="Enter resume file name"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C]"
            />
          </div>

          {/* Resume File */}
          <div>
            <label className="block text-sm text-[#7D7B78] mb-2">
              Resume File (PDF or DOCX)
            </label>

            <input
              type="file"
              name="file"
              accept=".pdf,.docx"
              onChange={handleChange}
              required={!isEditing}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817]"
            />

            {isEditing && (
              <p className="text-xs text-[#7D7B78] mt-2">
                Select a new file only if you want to replace the existing resume.
              </p>
            )}
          </div>

          <div className="flex gap-3">

            <button
              type="submit"
              className="rounded-full bg-[#281E1C] px-6 py-3 text-sm font-medium text-white hover:bg-[#40312D] transition"
            >
              {isEditing ? "Update Resume" : "Upload Resume"}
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

      {/* Resumes Table */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        {loading ? (
          <p className="text-sm text-[#7D7B78]">
            Loading resumes...
          </p>
        ) : (
          <>
            <p className="text-sm text-[#7D7B78] mb-4">
              Total Records: {resumes.length}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">

                <thead>
                  <tr className="border-b border-gray-200 text-[#7D7B78]">
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Resume</th>
                    <th className="py-3 px-4">Uploaded At</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {resumes.map((item) => (
                    <tr
                      key={item.resume_id}
                      className="border-b border-gray-100 text-[#1A1817]"
                    >
                      <td className="py-4 px-4">
                        {item.full_name}
                      </td>

                      <td className="py-4 px-4">
                        {item.email}
                      </td>

                      <td className="py-4 px-4">
                        {item.file_name}
                      </td>

                      <td className="py-4 px-4">
                        {item.uploaded_at
                          ? new Date(item.uploaded_at).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex gap-2">

                          {item.file_path && (
                            <a
                              href={getResumeUrl(item.file_path)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full bg-[#EAEAE8] px-4 py-2 text-xs font-medium text-[#281E1C] hover:bg-[#DADAD7] transition"
                            >
                              View
                            </a>
                          )}

                          <button
                            onClick={() => handleEdit(item)}
                            className="rounded-full bg-[#EAEAE8] px-4 py-2 text-xs font-medium text-[#281E1C] hover:bg-[#DADAD7] transition"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item.resume_id)}
                            className="rounded-full bg-red-50 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-100 transition"
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}

                  {resumes.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-8 text-center text-[#7D7B78]"
                      >
                        No candidate resumes found.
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

export default Resumes;
