"use client";

import React, { useState, useEffect } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const GENDER_OPTIONS = [
  { value: "", label: "Select gender" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const Profile = () => {
  // ---- State ----
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_no: "",
    date_of_birth: "",
    gender: "",
    address: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // ============================================================
  // FETCH PROFILE ON MOUNT
  // ============================================================

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setErrorMessage("");

    const token = localStorage.getItem("accessToken");

    if (!token) {
      setErrorMessage("You are not logged in. Please login again.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/dashboards/candidate/my-profile/`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      // 401 — token expired
      if (response.status === 401) {
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        setErrorMessage("Session expired. Please login again.");
        setLoading(false);
        return;
      }

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || `Failed to load profile (${response.status})`
        );
      }

      const p = data.data;
      setProfile(p);
      setFormData({
        full_name: p.full_name || "",
        email: p.email || "",
        phone_no: p.phone_no || "",
        date_of_birth: p.date_of_birth || "",
        gender: p.gender || "",
        address: p.address || "",
      });
    } catch (error) {
      if (error.name === "TypeError" && error.message.includes("fetch")) {
        setErrorMessage("Unable to connect to server. Please try again.");
      } else {
        setErrorMessage(error.message || "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // HANDLE INPUT CHANGE
  // ============================================================

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // ============================================================
  // VALIDATE FORM
  // ============================================================

  const validateForm = () => {
    const errors = {};

    if (!formData.full_name.trim()) {
      errors.full_name = "Full name is required.";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = "Please enter a valid email.";
    }

    if (
      formData.phone_no.trim() &&
      !/^[+]?[\d\s\-()]{7,20}$/.test(formData.phone_no.trim())
    ) {
      errors.phone_no = "Please enter a valid phone number.";
    }

    return errors;
  };

  // ============================================================
  // SAVE PROFILE (PATCH)
  // ============================================================

  const handleSave = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setFieldErrors({});

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage("Please fix the errors below.");
      return;
    }

    const token = localStorage.getItem("accessToken");
    if (!token) {
      setErrorMessage("You are not logged in. Please login again.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone_no: formData.phone_no.trim() || null,
        date_of_birth: formData.date_of_birth || null,
        gender: formData.gender || null,
        address: formData.address.trim() || null,
      };

      const response = await fetch(
        `${API_BASE_URL}/api/dashboards/candidate/my-profile/update/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.status === 401) {
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        setErrorMessage("Session expired. Please login again.");
        return;
      }

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || `Failed to update profile (${response.status})`
        );
      }

      setProfile(data.data);
      setFormData({
        full_name: data.data.full_name || "",
        email: data.data.email || "",
        phone_no: data.data.phone_no || "",
        date_of_birth: data.data.date_of_birth || "",
        gender: data.data.gender || "",
        address: data.data.address || "",
      });

      setSuccessMessage("Profile updated successfully!");
      setIsEditing(false);

      // localStorage user object bhi update karo (nav bar mein name/email dikhta hai)
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const u = JSON.parse(stored);
          u.full_name = data.data.full_name;
          u.email = data.data.email;
          u.phone_no = data.data.phone_no;
          localStorage.setItem("user", JSON.stringify(u));
        }
      } catch {
        /* ignore */
      }
    } catch (error) {
      if (error.name === "TypeError" && error.message.includes("fetch")) {
        setErrorMessage("Unable to connect to server. Please try again.");
      } else {
        setErrorMessage(error.message || "Something went wrong.");
      }
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // CANCEL EDIT
  // ============================================================

  const handleCancel = () => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || "",
        email: profile.email || "",
        phone_no: profile.phone_no || "",
        date_of_birth: profile.date_of_birth || "",
        gender: profile.gender || "",
        address: profile.address || "",
      });
    }
    setFieldErrors({});
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(false);
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="relative min-h-screen bg-[#e6e7e9] text-neutral-900 overflow-hidden flex items-center justify-center p-4 md:p-10 font-sans">
      {/* Custom CSS for 3D Floating Cubes & animations */}
      <style>{`
        .scene-cube {
          position: absolute;
          transform-style: preserve-3d;
          pointer-events: none;
          user-select: none;
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(var(--rot, 25deg)); }
          50% { transform: translateY(-14px) rotate(calc(var(--rot, 25deg) + 8deg)); }
        }
        .animate-float-1 { animation: floatSlow 7s ease-in-out infinite; }
        .animate-float-2 { animation: floatSlow 9s ease-in-out infinite reverse; }
        .animate-float-3 { animation: floatSlow 8s ease-in-out 1s infinite; }
      `}</style>

      {/* Background Floating 3D Dark Cubes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Large top-right cube */}
        <div
          className="scene-cube animate-float-1 hidden md:block"
          style={{
            width: 180,
            height: 180,
            top: "8%",
            right: "16%",
            "--rot": "-22deg",
            transform: "rotate(-22deg) skewY(-10deg)",
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-neutral-700 via-neutral-900 to-black rounded-sm shadow-[30px_40px_60px_rgba(0,0,0,0.35)]" />
        </div>

        {/* Medium right cube */}
        <div
          className="scene-cube animate-float-2 hidden md:block"
          style={{
            width: 110,
            height: 110,
            top: "34%",
            right: "10%",
            transform: "rotate(18deg) skewY(8deg)",
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-neutral-600 via-neutral-900 to-black rounded-sm shadow-[20px_30px_45px_rgba(0,0,0,0.35)]" />
        </div>

        {/* Left middle cube */}
        <div
          className="scene-cube animate-float-3 hidden sm:block"
          style={{
            width: 100,
            height: 100,
            top: "42%",
            left: "14%",
            transform: "rotate(35deg) skewY(-12deg)",
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-neutral-800 via-neutral-950 to-black rounded-sm shadow-[25px_35px_50px_rgba(0,0,0,0.4)]" />
        </div>

        {/* Bottom-left cube */}
        <div
          className="scene-cube animate-float-2 hidden md:block"
          style={{
            width: 120,
            height: 120,
            bottom: "12%",
            left: "20%",
            transform: "rotate(-15deg) skewY(10deg)",
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-neutral-700 via-neutral-900 to-black rounded-sm shadow-[25px_35px_55px_rgba(0,0,0,0.4)]" />
        </div>

        {/* Bottom-center cube */}
        <div
          className="scene-cube animate-float-1 hidden md:block"
          style={{
            width: 130,
            height: 130,
            bottom: "6%",
            left: "44%",
            transform: "rotate(40deg) skewY(-15deg)",
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-neutral-800 via-neutral-950 to-black rounded-sm shadow-[30px_40px_60px_rgba(0,0,0,0.45)]" />
        </div>

        {/* Bottom-right cube */}
        <div
          className="scene-cube animate-float-3 hidden sm:block"
          style={{
            width: 95,
            height: 95,
            bottom: "18%",
            right: "24%",
            transform: "rotate(28deg) skewY(8deg)",
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-neutral-700 via-neutral-900 to-black rounded-sm shadow-[20px_30px_45px_rgba(0,0,0,0.35)]" />
        </div>

        {/* Small top-left floating cube */}
        <div
          className="scene-cube animate-float-2 hidden sm:block"
          style={{
            width: 42,
            height: 42,
            top: "16%",
            left: "34%",
            transform: "rotate(20deg) skewY(-8deg)",
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-neutral-600 via-neutral-900 to-black rounded-sm shadow-[10px_15px_25px_rgba(0,0,0,0.35)]" />
        </div>
      </div>

      {/* Main Glassmorphic Card */}
      <div className="relative z-10 w-full max-w-4xl bg-white/75 backdrop-blur-2xl border border-white/80 rounded-[32px] shadow-[0_35px_80px_-15px_rgba(0,0,0,0.22)] p-6 sm:p-10 space-y-8">
        {/* Loading State */}
        {loading ? (
          <div className="py-16 text-center space-y-4">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-black border-t-transparent" />
            <p className="text-sm text-neutral-500">Loading profile...</p>
          </div>
        ) : errorMessage && !profile ? (
          /* Fatal Error State */
          <div className="py-12 text-center space-y-4">
            <p className="text-sm font-medium text-red-600">{errorMessage}</p>
            <button
              onClick={fetchProfile}
              className="rounded-full bg-black px-6 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 transition shadow-md"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-300/60 pb-6">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-neutral-950">
                  My Profile
                </h2>
                <p className="text-sm text-neutral-500 mt-1">
                  Manage your personal information
                </p>
              </div>

              <div className="flex items-center gap-3">
                {!isEditing ? (
                  <button
                    onClick={() => {
                      setSuccessMessage("");
                      setIsEditing(true);
                    }}
                    className="bg-black text-white px-7 py-2.5 rounded-full text-sm font-medium hover:bg-neutral-800 transition shadow-md"
                  >
                    Edit Profile
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black text-white text-xs font-medium">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    Editing Mode
                  </span>
                )}
              </div>
            </div>

            {/* Success / Error Banners */}
            {successMessage && (
              <div className="p-4 bg-neutral-900 text-white rounded-2xl text-sm flex items-center justify-between shadow-lg">
                <span>{successMessage}</span>
                <button
                  onClick={() => setSuccessMessage("")}
                  className="text-xs text-neutral-300 hover:text-white underline ml-4"
                >
                  Dismiss
                </button>
              </div>
            )}

            {errorMessage && (
              <div className="p-4 bg-red-50/90 border border-red-200 text-red-700 rounded-2xl text-sm flex items-center justify-between">
                <span>{errorMessage}</span>
                <button
                  onClick={() => setErrorMessage("")}
                  className="text-xs font-semibold underline ml-4"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Profile Content Container */}
            <div className="bg-white/60 border border-neutral-200/90 rounded-2xl p-5 sm:p-7 shadow-sm">
              {!isEditing ? (
                /* ------------ VIEW MODE ------------ */
                <div className="space-y-7">
                  {/* Avatar + Name */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-neutral-200/70 pb-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-950 text-2xl font-bold text-white shadow-md shrink-0">
                      {profile?.full_name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-neutral-950">
                        {profile?.full_name}
                      </h3>
                      <p className="text-sm text-neutral-500">
                        {profile?.email}
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-black px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                        {profile?.role || "Candidate"}
                      </span>
                    </div>
                  </div>

                  {/* Fields Grid */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <InfoField label="Full Name" value={profile?.full_name} />
                    <InfoField label="Email" value={profile?.email} />
                    <InfoField label="Phone" value={profile?.phone_no} />
                    <InfoField
                      label="Date of Birth"
                      value={profile?.date_of_birth}
                    />
                    <InfoField
                      label="Gender"
                      value={
                        profile?.gender
                          ? profile.gender.charAt(0).toUpperCase() +
                            profile.gender.slice(1)
                          : null
                      }
                    />
                    <InfoField
                      label="Address"
                      value={profile?.address}
                      fullWidth
                    />
                  </div>
                </div>
              ) : (
                /* ------------ EDIT MODE ------------ */
                <form onSubmit={handleSave} className="space-y-6" noValidate>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Full Name */}
                    <Field label="Full Name" error={fieldErrors.full_name}>
                      <input
                        type="text"
                        name="full_name"
                        value={formData.full_name}
                        onChange={handleChange}
                        disabled={saving}
                        className={`w-full rounded-xl border bg-white/90 px-4 py-2.5 text-sm text-neutral-900 transition focus:outline-none focus:ring-1 ${
                          fieldErrors.full_name
                            ? "border-red-300 focus:border-red-400 focus:ring-red-400"
                            : "border-neutral-300/80 focus:border-black focus:ring-black"
                        }`}
                      />
                    </Field>

                    {/* Email */}
                    <Field label="Email" error={fieldErrors.email}>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={saving}
                        className={`w-full rounded-xl border bg-white/90 px-4 py-2.5 text-sm text-neutral-900 transition focus:outline-none focus:ring-1 ${
                          fieldErrors.email
                            ? "border-red-300 focus:border-red-400 focus:ring-red-400"
                            : "border-neutral-300/80 focus:border-black focus:ring-black"
                        }`}
                      />
                    </Field>

                    {/* Phone */}
                    <Field label="Phone" error={fieldErrors.phone_no}>
                      <input
                        type="tel"
                        name="phone_no"
                        value={formData.phone_no}
                        onChange={handleChange}
                        disabled={saving}
                        className={`w-full rounded-xl border bg-white/90 px-4 py-2.5 text-sm text-neutral-900 transition focus:outline-none focus:ring-1 ${
                          fieldErrors.phone_no
                            ? "border-red-300 focus:border-red-400 focus:ring-red-400"
                            : "border-neutral-300/80 focus:border-black focus:ring-black"
                        }`}
                      />
                    </Field>

                    {/* Date of Birth */}
                    <Field label="Date of Birth">
                      <input
                        type="date"
                        name="date_of_birth"
                        value={formData.date_of_birth}
                        onChange={handleChange}
                        disabled={saving}
                        className="w-full rounded-xl border border-neutral-300/80 bg-white/90 px-4 py-2.5 text-sm text-neutral-900 transition focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
                      />
                    </Field>

                    {/* Gender */}
                    <Field label="Gender">
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        disabled={saving}
                        className="w-full rounded-xl border border-neutral-300/80 bg-white/90 px-4 py-2.5 text-sm text-neutral-900 transition focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
                      >
                        {GENDER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </Field>

                    {/* Address */}
                    <Field label="Address" fullWidth>
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        disabled={saving}
                        rows={3}
                        className="w-full rounded-xl border border-neutral-300/80 bg-white/90 px-4 py-2.5 text-sm text-neutral-900 transition focus:border-black focus:outline-none focus:ring-1 focus:ring-black resize-none"
                      />
                    </Field>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-3 border-t border-neutral-200/70 pt-5">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={saving}
                      className="rounded-full border border-neutral-300 bg-white/80 px-6 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-full bg-black px-7 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 transition shadow-md disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* ---------- Small helper components ---------- */

const InfoField = ({ label, value, fullWidth }) => (
  <div
    className={`${
      fullWidth ? "sm:col-span-2" : ""
    } bg-white/70 border border-white/90 rounded-xl p-4 shadow-sm`}
  >
    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
      {label}
    </p>
    <p className="mt-1 text-sm font-medium text-neutral-900 break-words">
      {value || "—"}
    </p>
  </div>
);

const Field = ({ label, error, children, fullWidth }) => (
  <div className={fullWidth ? "sm:col-span-2" : ""}>
    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
      {label}
    </label>
    {children}
    {error && <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>}
  </div>
);

export default Profile;