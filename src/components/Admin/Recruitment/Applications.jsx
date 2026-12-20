
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const Applications = () => {
  const [items, setItems] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    candidate_id: "",
    job_id: "",
    resume_id: "",
    application_status: "applied",
  };

  const [form, setForm] = useState(initialForm);

  const getToken = () =>
    typeof window !== "undefined"
      ? localStorage.getItem("accessToken")
      : null;

  const request = async (url, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      credentials: "include",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(
        result.message ||
        JSON.stringify(result.data || result) ||
        "Request failed"
      );
    }

    return result;
  };

  const getData = (result) =>
    Array.isArray(result.data) ? result.data : [];

  const fetchItems = async () => {
    const result = await request("/api/applications/");
    setItems(getData(result));
  };

  const fetchDropdowns = async () => {
    const [candidatesResult, jobsResult, resumesResult] =
      await Promise.all([
        request("/api/candidate-profiles/"),
        request("/api/jobs/"),
        request("/api/resumes/"),
      ]);

    setCandidates(getData(candidatesResult));
    setJobs(getData(jobsResult));
    setResumes(getData(resumesResult));
  };

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([fetchItems(), fetchDropdowns()]);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      if (!editingId) {
        if (!form.candidate_id || !form.job_id) {
          throw new Error("Please select a candidate and a job.");
        }

        const payload = {
          candidate_id: Number(form.candidate_id),
          job_id: Number(form.job_id),
          resume_id: form.resume_id
            ? Number(form.resume_id)
            : null,
        };

        await request("/api/applications/create/", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        alert("Application created successfully.");
      } else {
        const payload = {
          application_status: form.application_status,
          resume_id: form.resume_id
            ? Number(form.resume_id)
            : null,
        };

        await request(`/api/applications/${editingId}/update/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        alert("Application updated successfully.");
      }

      resetForm();
      await fetchItems();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.application_id);

    setForm({
      candidate_id: item.candidate || "",
      job_id: item.job || "",
      resume_id: item.resume || "",
      application_status: item.application_status || "applied",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    try {
      await request(`/api/applications/${id}/delete/`, {
        method: "DELETE",
      });

      alert("Application deleted successfully.");
      await fetchItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const getCandidateName = (candidate) =>
    candidate.full_name ||
    candidate.user?.full_name ||
    `Candidate ${candidate.candidate_id}`;

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold text-[#1A1817]">
          Manage Applications
        </h2>

        <p className="text-sm text-[#7D7B78] mt-1">
          View and manage candidate job applications.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm space-y-4"
      >
        <h3 className="font-semibold text-[#281E1C]">
          {editingId ? "Update Application" : "Add Application"}
        </h3>

        {!editingId && (
          <>
            <div>
              <label className="block text-sm font-medium mb-2">
                Candidate
              </label>

              <select
                name="candidate_id"
                value={form.candidate_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#EAEAE8] bg-white p-3 text-sm outline-none"
              >
                <option value="">Select Candidate</option>

                {candidates.map((candidate) => (
                  <option
                    key={candidate.candidate_id}
                    value={candidate.candidate_id}
                  >
                    {getCandidateName(candidate)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Job
              </label>

              <select
                name="job_id"
                value={form.job_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#EAEAE8] bg-white p-3 text-sm outline-none"
              >
                <option value="">Select Job</option>

                {jobs.map((job) => (
                  <option key={job.job_id} value={job.job_id}>
                    {job.job_title}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">
            Resume (Optional)
          </label>

          <select
            name="resume_id"
            value={form.resume_id}
            onChange={handleChange}
            className="w-full rounded-xl border border-[#EAEAE8] bg-white p-3 text-sm outline-none"
          >
            <option value="">No Resume</option>

            {resumes.map((resume) => (
              <option
                key={resume.resume_id}
                value={resume.resume_id}
              >
                {resume.file_name || `Resume ${resume.resume_id}`}
              </option>
            ))}
          </select>
        </div>

        {editingId && (
          <div>
            <label className="block text-sm font-medium mb-2">
              Application Status
            </label>

            <select
              name="application_status"
              value={form.application_status}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#EAEAE8] bg-white p-3 text-sm outline-none"
            >
              <option value="applied">Applied</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
              <option value="hired">Hired</option>
            </select>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#281E1C] text-white px-6 py-3 text-sm font-medium disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Application"
                : "Create Application"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full bg-[#EAEAE8] text-[#281E1C] px-6 py-3 text-sm font-medium"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm">
        <h3 className="font-semibold text-[#281E1C] mb-5">
          Applications ({items.length})
        </h3>

        {loading ? (
          <p className="text-sm text-[#7D7B78]">
            Loading applications...
          </p>
        ) : items.length === 0 ? (
          <p className="text-sm text-[#7D7B78]">
            No applications found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EAEAE8] text-[#7D7B78]">
                  <th className="py-3 pr-4">Candidate</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Job</th>
                  <th className="py-3 pr-4">Resume</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Applied At</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.application_id}
                    className="border-b border-[#EAEAE8]/70"
                  >
                    <td className="py-4 pr-4 font-medium text-[#1A1817]">
                      {item.candidate_name}
                    </td>

                    <td className="py-4 pr-4">
                      {item.candidate_email}
                    </td>

                    <td className="py-4 pr-4">
                      {item.job_title}
                    </td>

                    <td className="py-4 pr-4">
                      {item.resume_file || "No Resume"}
                    </td>

                    <td className="py-4 pr-4 capitalize">
                      {item.application_status}
                    </td>

                    <td className="py-4 pr-4">
                      {item.applied_at
                        ? new Date(item.applied_at).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="py-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-[#281E1C] font-medium hover:underline"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(item.application_id)}
                          className="text-red-600 font-medium hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default Applications;
