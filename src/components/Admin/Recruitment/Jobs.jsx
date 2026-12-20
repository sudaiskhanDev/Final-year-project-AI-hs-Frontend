
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [hrProfiles, setHrProfiles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    hr_id: "",
    job_title: "",
    job_description: "",
    required_exp: "0",
    minimum_score: "0",
    due_date: "",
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

  const fetchJobs = async () => {
    const result = await request("/api/jobs/");
    setJobs(getData(result));
  };

  const fetchHRProfiles = async () => {
    const result = await request("/api/hr-profiles/");
    setHrProfiles(getData(result));
  };

  const fetchUsers = async () => {
    const result = await request("/api/users/");
    setUsers(getData(result));
  };

  const loadData = async () => {
    try {
      setLoading(true);

      await Promise.all([
        fetchJobs(),
        fetchHRProfiles(),
        fetchUsers(),
      ]);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getHRName = (hr) => {
    const user = users.find(
      (item) => Number(item.user_id) === Number(hr.user_id)
    );

    return (
      hr.full_name ||
      hr.user?.full_name ||
      user?.full_name ||
      `HR ${hr.hr_id}`
    );
  };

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

      const payload = {
        job_title: form.job_title.trim(),
        job_description: form.job_description.trim(),
        required_exp: form.required_exp,
        minimum_score: form.minimum_score,
        due_date: form.due_date,
      };

      if (!editingId) {
        if (!form.hr_id) {
          throw new Error("Please select an HR profile.");
        }

        payload.hr_id = Number(form.hr_id);

        await request("/api/jobs/create/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else {
        await request(`/api/jobs/${editingId}/update/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      }

      alert(
        editingId
          ? "Job updated successfully."
          : "Job created successfully."
      );

      resetForm();
      await fetchJobs();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (job) => {
    setEditingId(job.job_id);

    setForm({
      hr_id: job.hr || "",
      job_title: job.job_title || "",
      job_description: job.job_description || "",
      required_exp: job.required_exp ?? "0",
      minimum_score: job.minimum_score ?? "0",
      due_date: job.due_date || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      await request(`/api/jobs/${jobId}/delete/`, {
        method: "DELETE",
      });

      alert("Job deleted successfully.");
      await fetchJobs();
    } catch (error) {
      alert(error.message);
    }
  };

  const getJobHRName = (job) => {
    const hr = hrProfiles.find(
      (item) => Number(item.hr_id) === Number(job.hr)
    );

    return job.hr_name || (hr ? getHRName(hr) : "HR");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#1A1817]">
          Manage Jobs
        </h2>
        <p className="text-sm text-[#7D7B78] mt-1">
          Create and manage job postings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm space-y-4"
      >
        <h3 className="font-semibold text-[#281E1C]">
          {editingId ? "Update Job" : "Add New Job"}
        </h3>

        {!editingId && (
          <div>
            <label className="block text-sm font-medium text-[#1A1817] mb-2">
              HR Profile
            </label>

            <select
              name="hr_id"
              value={form.hr_id}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#EAEAE8] bg-white p-3 text-sm outline-none"
            >
              <option value="">Select HR</option>

              {hrProfiles.map((hr) => (
                <option key={hr.hr_id} value={hr.hr_id}>
                  {getHRName(hr)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-[#1A1817] mb-2">
            Job Title
          </label>

          <input
            name="job_title"
            value={form.job_title}
            onChange={handleChange}
            required
            maxLength={200}
            placeholder="Enter job title"
            className="w-full rounded-xl border border-[#EAEAE8] p-3 text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#1A1817] mb-2">
            Job Description
          </label>

          <textarea
            name="job_description"
            value={form.job_description}
            onChange={handleChange}
            required
            rows={4}
            placeholder="Enter job description"
            className="w-full rounded-xl border border-[#EAEAE8] p-3 text-sm outline-none resize-y"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Required Experience (Years)
            </label>

            <input
              type="number"
              name="required_exp"
              value={form.required_exp}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
              className="w-full rounded-xl border border-[#EAEAE8] p-3 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Minimum Score
            </label>

            <input
              type="number"
              name="minimum_score"
              value={form.minimum_score}
              onChange={handleChange}
              min="0"
              max="100"
              step="0.01"
              required
              className="w-full rounded-xl border border-[#EAEAE8] p-3 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Due Date
            </label>

            <input
              type="date"
              name="due_date"
              value={form.due_date}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#EAEAE8] p-3 text-sm outline-none"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#281E1C] text-white px-6 py-3 text-sm font-medium disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Job"
                : "Create Job"}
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
          All Jobs ({jobs.length})
        </h3>

        {loading ? (
          <p className="text-sm text-[#7D7B78]">Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <p className="text-sm text-[#7D7B78]">No jobs found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EAEAE8] text-[#7D7B78]">
                  <th className="py-3 pr-4">Job Title</th>
                  <th className="py-3 pr-4">HR</th>
                  <th className="py-3 pr-4">Experience</th>
                  <th className="py-3 pr-4">Score</th>
                  <th className="py-3 pr-4">Due Date</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {jobs.map((job) => (
                  <tr
                    key={job.job_id}
                    className="border-b border-[#EAEAE8]/70"
                  >
                    <td className="py-4 pr-4 font-medium text-[#1A1817]">
                      {job.job_title}
                    </td>

                    <td className="py-4 pr-4">
                      {getJobHRName(job)}
                    </td>

                    <td className="py-4 pr-4">
                      {job.required_exp} years
                    </td>

                    <td className="py-4 pr-4">
                      {job.minimum_score}%
                    </td>

                    <td className="py-4 pr-4">
                      {job.due_date}
                    </td>

                    <td className="py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(job)}
                          className="text-[#281E1C] font-medium hover:underline"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(job.job_id)}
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

export default Jobs;
