
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const initialForm = {
  user: "",
  date_of_birth: "",
  gender: "",
  address: "",
};

const CandidateProfiles = () => {
  const [profiles, setProfiles] = useState([]);
  const [candidateUsers, setCandidateUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    "Content-Type": "application/json",
  });

  const getErrorMessage = (data) => {
    if (typeof data === "string") return data;
    if (data?.message) return data.message;

    if (data?.errors) {
      return Object.values(data.errors).flat().join(", ");
    }

    return (
      Object.values(data || {}).flat().join(", ") ||
      "Something went wrong."
    );
  };

  // GET CANDIDATE NAME
  const getCandidateName = (profile) => {
    const user = candidateUsers.find(
      (item) => Number(item.user_id) === Number(profile.user)
    );

    return (
      user?.full_name ||
      profile.user_name ||
      profile.full_name ||
      "-"
    );
  };

  // FETCH CANDIDATE PROFILES
  const fetchProfiles = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/candidate-profiles/`,
        {
          method: "GET",
          headers: getHeaders(),
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      setProfiles(
        Array.isArray(result.data)
          ? result.data
          : Array.isArray(result)
          ? result
          : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH CANDIDATE USERS
  const fetchCandidateUsers = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users/`,
        {
          headers: getHeaders(),
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      const users = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result)
        ? result
        : [];

      setCandidateUsers(
        users.filter((user) => user.role === "candidate")
      );
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchProfiles();
    fetchCandidateUsers();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // OPEN CREATE FORM
  const handleCreate = () => {
    setEditingProfile(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = async (profile) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/api/candidate-profiles/${profile.candidate_id}/`,
        {
          headers: getHeaders(),
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      const data = result.data || result;

      setEditingProfile(data);

      setFormData({
        user: data.user ?? "",
        date_of_birth: data.date_of_birth || "",
        gender: data.gender || "",
        address: data.address || "",
      });

      setShowForm(true);
    } catch (err) {
      setError(err.message);
    }
  };

  // CREATE / UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const isEditing = Boolean(editingProfile);

      const url = isEditing
        ? `${API_BASE_URL}/api/candidate-profiles/${editingProfile.candidate_id}/update/`
        : `${API_BASE_URL}/api/candidate-profiles/create/`;

      const payload = {
        date_of_birth: formData.date_of_birth || null,
        gender: formData.gender || null,
        address: formData.address || null,
      };

      if (!isEditing) {
        payload.user_id = Number(formData.user);
      }

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      setSuccess(
        isEditing
          ? "Candidate profile updated successfully."
          : "Candidate profile created successfully."
      );

      setShowForm(false);
      setEditingProfile(null);
      setFormData(initialForm);

      await fetchProfiles();
      await fetchCandidateUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE PROFILE
  const handleDelete = async (candidateId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this candidate profile?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/api/candidate-profiles/${candidateId}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(getErrorMessage(result));
      }

      setSuccess("Candidate profile deleted successfully.");

      await fetchProfiles();
      await fetchCandidateUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen text-[#1A1817]">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-[#7D7B78] mb-2">
            Admin Workspace / Candidate Profiles
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">
            Manage Candidate Profiles
          </h1>

          <p className="text-sm text-[#7D7B78] mt-2">
            Manage registered candidate profiles on JobNest.
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="rounded-full bg-[#281E1C] text-white px-6 py-3 text-sm font-medium hover:bg-[#40312D] transition"
        >
          + Add Candidate Profile
        </button>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="mb-5 rounded-2xl bg-red-50 border border-red-100 text-red-700 p-4 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-2xl bg-white/70 border border-white text-[#281E1C] p-4 text-sm">
          {success}
        </div>
      )}

      {/* PROFILES TABLE */}
      <div className="bg-white/65 backdrop-blur-xl border border-white/80 rounded-[28px] shadow-[0_20px_40px_rgba(0,0,0,0.05)] overflow-hidden">

        <div className="p-6 border-b border-[#1A1817]/5 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold">
              All Candidate Profiles
            </h2>

            <p className="text-sm text-[#7D7B78] mt-1">
              Total Candidates: {profiles.length}
            </p>
          </div>

          <button
            onClick={fetchProfiles}
            className="text-sm text-[#281E1C] font-medium hover:underline"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[#7D7B78]">
            Loading candidate profiles...
          </div>
        ) : profiles.length === 0 ? (
          <div className="p-12 text-center text-[#7D7B78]">
            No candidate profiles found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/50">
                <tr className="text-xs uppercase tracking-wider text-[#7D7B78]">
                  <th className="px-6 py-4">Candidate Name</th>
                  <th className="px-6 py-4">User ID</th>
                  <th className="px-6 py-4">Date of Birth</th>
                  <th className="px-6 py-4">Gender</th>
                  <th className="px-6 py-4">Address</th>
                  <th className="px-6 py-4">Created At</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {profiles.map((profile) => (
                  <tr
                    key={profile.candidate_id}
                    className="border-t border-[#1A1817]/5 hover:bg-white/50 transition"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-[#281E1C]">
                      {getCandidateName(profile)}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {profile.user}
                    </td>

                    <td className="px-6 py-4 text-sm text-[#7D7B78]">
                      {profile.date_of_birth || "-"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-[#EAEAE8] px-3 py-1 text-xs font-medium capitalize text-[#281E1C]">
                        {profile.gender || "-"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-[#7D7B78] max-w-[200px] truncate">
                      {profile.address || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm text-[#7D7B78]">
                      {profile.created_at
                        ? new Date(profile.created_at).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => handleEdit(profile)}
                          className="rounded-full bg-[#EAEAE8] px-4 py-2 text-xs font-medium text-[#281E1C] hover:bg-[#DCDCD8] transition"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(profile.candidate_id)}
                          className="rounded-full bg-[#F4EDEC] px-4 py-2 text-xs font-medium text-[#7A3028] hover:bg-[#EBDAD7] transition"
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

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-[#1A1817]/30 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#F7F7F5] rounded-[28px] border border-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] p-7">

            <div className="flex justify-between items-center mb-7">
              <div>
                <h2 className="text-2xl font-semibold">
                  {editingProfile
                    ? "Edit Candidate Profile"
                    : "Create Candidate Profile"}
                </h2>

                <p className="text-sm text-[#7D7B78] mt-1">
                  Enter candidate profile information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-9 h-9 rounded-full bg-white text-[#281E1C] hover:bg-[#EAEAE8]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {!editingProfile && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Select Candidate User
                  </label>

                  <select
                    name="user"
                    value={formData.user}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                  >
                    <option value="">Select Candidate</option>

                    {candidateUsers
                      .filter(
                        (user) =>
                          !profiles.some(
                            (profile) =>
                              String(profile.user) === String(user.user_id)
                          )
                      )
                      .map((user) => (
                        <option key={user.user_id} value={user.user_id}>
                          {user.full_name} ({user.email})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">
                  Date of Birth
                </label>

                <input
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Gender
                </label>

                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Address
                </label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C] resize-none"
                  placeholder="Enter candidate address"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-full border border-[#D8D6D2] py-3 text-sm font-medium text-[#281E1C] hover:bg-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-[#281E1C] py-3 text-sm font-medium text-white hover:bg-[#40312D] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingProfile
                    ? "Update Profile"
                    : "Create Profile"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CandidateProfiles;
