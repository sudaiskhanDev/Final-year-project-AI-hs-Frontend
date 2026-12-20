
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const JobQualifications = () => {
  const [items, setItems] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [qualifications, setQualifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const initialForm = {
    job_id: "",
    qualification_id: "",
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
    const result = await request("/api/job-qualifications/");
    setItems(getData(result));
  };

  const fetchDropdowns = async () => {
    const [jobsResult, qualificationsResult] = await Promise.all([
      request("/api/jobs/"),
      request("/api/qualifications/"),
    ]);

    setJobs(getData(jobsResult));
    setQualifications(getData(qualificationsResult));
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

      if (!form.qualification_id) {
        throw new Error("Please select a qualification.");
      }

      if (!editingId && !form.job_id) {
        throw new Error("Please select a job.");
      }

      const payload = {
        qualification_id: Number(form.qualification_id),
      };

      if (!editingId) {
        payload.job_id = Number(form.job_id);

        await request("/api/job-qualifications/create/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else {
        await request(`/api/job-qualifications/${editingId}/update/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      }

      alert(
        editingId
          ? "Job qualification updated."
          : "Job qualification created."
      );

      resetForm();
      await fetchItems();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.job_qualification_id);

    setForm({
      job_id: item.job,
      qualification_id: item.qualification,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this qualification?")) {
      return;
    }

    try {
      await request(`/api/job-qualifications/${id}/delete/`, {
        method: "DELETE",
      });

      alert("Job qualification deleted.");
      await fetchItems();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold text-[#1A1817]">
          Manage Job Qualifications
        </h2>

        <p className="text-sm text-[#7D7B78] mt-1">
          Assign qualifications to job postings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm space-y-4"
      >
        <h3 className="font-semibold text-[#281E1C]">
          {editingId
            ? "Update Job Qualification"
            : "Add Job Qualification"}
        </h3>

        {!editingId && (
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
        )}

        <div>
          <label className="block text-sm font-medium mb-2">
            Qualification
          </label>

          <select
            name="qualification_id"
            value={form.qualification_id}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#EAEAE8] bg-white p-3 text-sm outline-none"
          >
            <option value="">Select Qualification</option>

            {qualifications.map((qualification) => (
              <option
                key={qualification.qualification_id}
                value={qualification.qualification_id}
              >
                {qualification.qualification_name}
              </option>
            ))}
          </select>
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
                ? "Update Qualification"
                : "Add Qualification"}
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
          Job Qualifications ({items.length})
        </h3>

        {loading ? (
          <p className="text-sm text-[#7D7B78]">
            Loading qualifications...
          </p>
        ) : items.length === 0 ? (
          <p className="text-sm text-[#7D7B78]">
            No job qualifications found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EAEAE8] text-[#7D7B78]">
                  <th className="py-3 pr-4">Job</th>
                  <th className="py-3 pr-4">Qualification</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.job_qualification_id}
                    className="border-b border-[#EAEAE8]/70"
                  >
                    <td className="py-4 pr-4 font-medium text-[#1A1817]">
                      {item.job_title}
                    </td>

                    <td className="py-4 pr-4">
                      {item.qualification_name}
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
                          onClick={() =>
                            handleDelete(item.job_qualification_id)
                          }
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

export default JobQualifications;
