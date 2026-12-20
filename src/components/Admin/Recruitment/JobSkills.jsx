
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const JobSkills = () => {
  const [items, setItems] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const initialForm = {
    job_id: "",
    skill_id: "",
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
    const result = await request("/api/job-skills/");
    setItems(getData(result));
  };

  const fetchDropdowns = async () => {
    const [jobsResult, skillsResult] = await Promise.all([
      request("/api/jobs/"),
      request("/api/skills/"),
    ]);

    setJobs(getData(jobsResult));
    setSkills(getData(skillsResult));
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

      if (!form.skill_id) {
        throw new Error("Please select a skill.");
      }

      if (!editingId && !form.job_id) {
        throw new Error("Please select a job.");
      }

      const payload = {
        skill_id: Number(form.skill_id),
      };

      if (!editingId) {
        payload.job_id = Number(form.job_id);

        await request("/api/job-skills/create/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else {
        await request(`/api/job-skills/${editingId}/update/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      }

      alert(editingId ? "Job skill updated." : "Job skill created.");

      resetForm();
      await fetchItems();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.job_skill_id);

    setForm({
      job_id: item.job,
      skill_id: item.skill,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job skill?")) {
      return;
    }

    try {
      await request(`/api/job-skills/${id}/delete/`, {
        method: "DELETE",
      });

      alert("Job skill deleted.");
      await fetchItems();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold text-[#1A1817]">
          Manage Job Skills
        </h2>
        <p className="text-sm text-[#7D7B78] mt-1">
          Assign skills to job postings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm space-y-4"
      >
        <h3 className="font-semibold text-[#281E1C]">
          {editingId ? "Update Job Skill" : "Add Job Skill"}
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
            Skill
          </label>

          <select
            name="skill_id"
            value={form.skill_id}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#EAEAE8] bg-white p-3 text-sm outline-none"
          >
            <option value="">Select Skill</option>

            {skills.map((skill) => (
              <option key={skill.skill_id} value={skill.skill_id}>
                {skill.skill_name}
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
                ? "Update Skill"
                : "Add Skill"}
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
          Job Skills ({items.length})
        </h3>

        {loading ? (
          <p className="text-sm text-[#7D7B78]">Loading job skills...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-[#7D7B78]">No job skills found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EAEAE8] text-[#7D7B78]">
                  <th className="py-3 pr-4">Job</th>
                  <th className="py-3 pr-4">Skill</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.job_skill_id}
                    className="border-b border-[#EAEAE8]/70"
                  >
                    <td className="py-4 pr-4 font-medium text-[#1A1817]">
                      {item.job_title}
                    </td>

                    <td className="py-4 pr-4">
                      {item.skill_name}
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
                          onClick={() => handleDelete(item.job_skill_id)}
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

export default JobSkills;
