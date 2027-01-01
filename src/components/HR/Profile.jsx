
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const PROFILE_API = `${API_BASE_URL}/api/dashboards/hr/my-profile/`;
const UPDATE_API = `${API_BASE_URL}/api/dashboards/hr/my-profile/update/`;

const Profile = () => {
  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_no: "",
    department: "",
    designation: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("accessToken");
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Authentication required. Please log in again.");
        return;
      }

      const response = await fetch(PROFILE_API, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Failed to load profile."
        );
      }

      const data = result.data || result;

      setProfile(data);

      setFormData({
        full_name: data.full_name || "",
        email: data.email || "",
        phone_no: data.phone_no || "",
        department: data.department || "",
        designation: data.designation || "",
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || "",
        email: profile.email || "",
        phone_no: profile.phone_no || "",
        department: profile.department || "",
        designation: profile.designation || "",
      });
    }

    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error("Authentication required. Please log in again.");
      }

      const payload = {
        full_name: formData.full_name.trim(),
        phone_no: formData.phone_no.trim(),
        department: formData.department.trim(),
        designation: formData.designation.trim(),
      };

      const response = await fetch(UPDATE_API, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Failed to update profile."
        );
      }

      const updatedData = result.data || result;

      setProfile(updatedData);

      setFormData({
        full_name: updatedData.full_name || "",
        email: updatedData.email || "",
        phone_no: updatedData.phone_no || "",
        department: updatedData.department || "",
        designation: updatedData.designation || "",
      });

      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#E8E3DF] bg-white px-4 py-3 text-sm text-[#281E1C] outline-none transition focus:border-[#C83214]";

  const labelClass =
    "text-sm font-medium text-[#514743]";

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E8E3DF] border-t-[#C83214]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#281E1C]">
            My Profile
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Manage your personal and professional information.
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => {
              setEditing(true);
              setError("");
              setSuccess("");
            }}
            className="rounded-xl bg-[#281E1C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#40302B]"
          >
            Edit Profile
          </button>
        )}
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {profile && (
        <form onSubmit={handleSubmit}>

          {/* Profile Card */}
          <div className="overflow-hidden rounded-2xl border border-[#EAE5E1] bg-white shadow-sm">

            {/* Profile Banner */}
            <div className="border-b border-[#F0ECE9] bg-[#F9F7F5] px-7 py-7">
              <div className="flex items-center gap-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#281E1C] text-xl font-semibold text-white">
                  {formData.full_name
                    ? formData.full_name.charAt(0).toUpperCase()
                    : "H"}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-[#281E1C]">
                    {formData.full_name || "HR Account"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {formData.designation || "HR Professional"}
                  </p>

                  <span className="mt-2 inline-flex rounded-full bg-[#F0EAE6] px-3 py-1 text-xs font-medium text-[#704E42]">
                    HR Account
                  </span>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="p-7">

              <div className="mb-6">
                <h3 className="text-base font-semibold text-[#281E1C]">
                  Personal Information
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Your account and contact details.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                {/* Full Name */}
                <div>
                  <label className={labelClass}>
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    disabled={!editing}
                    required
                    className={`${inputClass} disabled:cursor-not-allowed disabled:bg-[#F8F7F6]`}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className={labelClass}>
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className={`${inputClass} cursor-not-allowed bg-[#F8F7F6]`}
                  />

                  <p className="mt-1.5 text-[11px] text-gray-400">
                    Email address cannot be changed.
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <label className={labelClass}>
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone_no"
                    value={formData.phone_no}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter phone number"
                    className={`${inputClass} disabled:cursor-not-allowed disabled:bg-[#F8F7F6]`}
                  />
                </div>

              </div>

              {/* Professional Information */}
              <div className="mb-6 mt-10 border-t border-[#F0ECE9] pt-7">
                <h3 className="text-base font-semibold text-[#281E1C]">
                  Professional Information
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Your role and department information.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                {/* Department */}
                <div>
                  <label className={labelClass}>
                    Department
                  </label>

                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter department"
                    className={`${inputClass} disabled:cursor-not-allowed disabled:bg-[#F8F7F6]`}
                  />
                </div>

                {/* Designation */}
                <div>
                  <label className={labelClass}>
                    Designation
                  </label>

                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter designation"
                    className={`${inputClass} disabled:cursor-not-allowed disabled:bg-[#F8F7F6]`}
                  />
                </div>

              </div>

              {/* Actions */}
              {editing && (
                <div className="mt-10 flex flex-wrap justify-end gap-3 border-t border-[#F0ECE9] pt-6">

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="rounded-xl border border-[#E8E3DF] px-5 py-3 text-sm font-medium text-[#514743] transition hover:bg-[#F7F4F1] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#C83214] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#A92810] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                </div>
              )}

            </div>
          </div>

        </form>
      )}

    </div>
  );
};

export default Profile;
