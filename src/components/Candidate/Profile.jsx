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
          headers: { Authorization: `Bearer ${token}` },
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
    <div className="relative min-h-screen overflow-hidden bg-[#F7F4F1] p-4 font-sans text-[#121212] md:p-10">

      {/* Subtle top crimson glow (consistent with all pages) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.08),transparent_62%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-center">

        {/* MAIN WHITE CARD */}
        <div className="w-full space-y-7 rounded-[24px] bg-white p-6 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-10">

          {/* ==========================================================
              LOADING STATE
          ========================================================== */}
          {loading ? (
            <div className="space-y-6 py-10">

              {/* Header skeleton */}
              <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-6">
                <div className="space-y-2">
                  <div className="h-7 w-40 animate-pulse rounded bg-[#F3F4F6]" />
                  <div className="h-3 w-56 animate-pulse rounded bg-[#F3F4F6]" />
                </div>
                <div className="h-10 w-32 animate-pulse rounded-full bg-[#F3F4F6]" />
              </div>

              {/* Info grid skeleton */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-[18px] bg-[#F7F7F8] p-4"
                  >
                    <div className="mb-2 h-2.5 w-20 animate-pulse rounded bg-[#E5E7EB]" />
                    <div className="h-4 w-32 animate-pulse rounded bg-[#E5E7EB]" />
                  </div>
                ))}
              </div>

            </div>
          ) : errorMessage && !profile ? (

            /* ==========================================================
                FATAL ERROR STATE
            ========================================================== */
            <div className="space-y-5 py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2] text-2xl font-bold text-[#DC2626]">
                !
              </div>

              <h3 className="text-[18px] font-bold text-[#121212]">
                Unable to Load Profile
              </h3>

              <p className="mx-auto max-w-md text-[13px] leading-6 text-[#6B7280]">
                {errorMessage}
              </p>

              <button
                onClick={fetchProfile}
                className="
                  inline-flex items-center gap-2 rounded-full bg-[#0D0D0D]
                  px-6 py-3 text-[13px] font-semibold text-white
                  shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                  transition-all duration-200 hover:bg-[#222]
                  hover:-translate-y-0.5
                "
              >
                Retry <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : (
            <>

              {/* ==========================================================
                  HEADER ROW
              ========================================================== */}
              <div className="flex flex-col justify-between gap-4 border-b border-[#F3F4F6] pb-6 sm:flex-row sm:items-end">

                <div>
                  {/* Eyebrow pill */}
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                    Candidate Profile
                  </span>

                  <h2 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#121212] sm:text-[32px]">
                    My Profile
                  </h2>

                  <p className="mt-1.5 text-[13px] text-[#6B7280]">
                    Manage your personal information
                  </p>
                </div>

                {/* Action pill */}
                <div className="flex items-center gap-3">
                  {!isEditing ? (
                    <button
                      onClick={() => {
                        setSuccessMessage("");
                        setIsEditing(true);
                      }}
                      className="
                        inline-flex items-center gap-2 rounded-full
                        bg-[#0D0D0D] px-6 py-3 text-[13px] font-semibold
                        text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                        transition-all duration-200 hover:bg-[#222]
                        hover:-translate-y-0.5
                      "
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                      Edit Profile
                    </button>
                  ) : (
                    <span
                      className="
                        inline-flex items-center gap-2 rounded-full
                        bg-[#FEF2F2] px-3.5 py-1.5 text-[11px]
                        font-semibold uppercase tracking-wider text-[#C83214]
                      "
                    >
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C83214]" />
                      Editing Mode
                    </span>
                  )}
                </div>
              </div>

              {/* ==========================================================
                  SUCCESS BANNER
              ========================================================== */}
              {successMessage && (
                <div
                  role="status"
                  className="
                    flex items-start gap-3 rounded-[16px] border
                    border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3
                  "
                >
                  <span
                    className="
                      flex h-5 w-5 shrink-0 items-center justify-center
                      rounded-full bg-[#16A34A] text-[11px] font-bold text-white
                    "
                  >
                    ✓
                  </span>
                  <span className="flex-1 pt-0.5 text-[12px] font-medium leading-5 text-[#16A34A]">
                    {successMessage}
                  </span>
                  <button
                    onClick={() => setSuccessMessage("")}
                    className="text-[11px] font-medium text-[#16A34A] underline-offset-2 hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* ==========================================================
                  ERROR BANNER
              ========================================================== */}
              {errorMessage && (
                <div
                  role="alert"
                  className="
                    flex items-start gap-3 rounded-[16px] border
                    border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3
                  "
                >
                  <span
                    className="
                      flex h-5 w-5 shrink-0 items-center justify-center
                      rounded-full bg-[#DC2626] text-[11px] font-bold text-white
                    "
                  >
                    !
                  </span>
                  <span className="flex-1 pt-0.5 text-[12px] font-medium leading-5 text-[#DC2626]">
                    {errorMessage}
                  </span>
                  <button
                    onClick={() => setErrorMessage("")}
                    className="text-[11px] font-medium text-[#DC2626] underline-offset-2 hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* ==========================================================
                  PROFILE CONTENT — VIEW OR EDIT MODE
              ========================================================== */}
              <div>

                {!isEditing ? (
                  /* ---------------- VIEW MODE ---------------- */
                  <div className="space-y-6">

                    {/* Avatar + Name block */}
                    <div className="flex flex-col gap-4 border-b border-[#F3F4F6] pb-6 sm:flex-row sm:items-center">

                      <div
                        className="
                          flex h-16 w-16 shrink-0 items-center justify-center
                          rounded-full bg-[#0D0D0D] text-[22px] font-bold text-white
                          shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                        "
                      >
                        {profile?.full_name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-[19px] font-bold tracking-[-0.01em] text-[#121212]">
                          {profile?.full_name}
                        </h3>
                        <p className="mt-0.5 truncate text-[13px] text-[#6B7280]">
                          {profile?.email}
                        </p>
                        <span
                          className="
                            mt-2 inline-flex items-center gap-1.5 rounded-full
                            bg-[#FEF2F2] px-3 py-1 text-[10px] font-semibold
                            uppercase tracking-wider text-[#C83214]
                          "
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                          {profile?.role || "Candidate"}
                        </span>
                      </div>
                    </div>

                    {/* Info Grid */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                  /* ---------------- EDIT MODE ---------------- */
                  <form
                    onSubmit={handleSave}
                    className="space-y-6"
                    noValidate
                  >

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                      {/* Full Name */}
                      <Field label="Full Name" error={fieldErrors.full_name}>
                        <input
                          type="text"
                          name="full_name"
                          value={formData.full_name}
                          onChange={handleChange}
                          disabled={saving}
                          autoComplete="name"
                          className={getInputClass(!!fieldErrors.full_name)}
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
                          autoComplete="email"
                          className={getInputClass(!!fieldErrors.email)}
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
                          autoComplete="tel"
                          className={getInputClass(!!fieldErrors.phone_no)}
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
                          className={getInputClass(false)}
                        />
                      </Field>

                      {/* Gender */}
                      <Field label="Gender">
                        <select
                          name="gender"
                          value={formData.gender}
                          onChange={handleChange}
                          disabled={saving}
                          className={`${getInputClass(false)} cursor-pointer`}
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
                          className={`${getInputClass(false)} resize-none`}
                        />
                      </Field>

                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 border-t border-[#F3F4F6] pt-6">

                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={saving}
                        className="
                          inline-flex items-center justify-center gap-2
                          rounded-full border border-[#E5E7EB] bg-white
                          px-6 py-3 text-[13px] font-medium text-[#121212]
                          shadow-sm transition-all duration-200
                          hover:bg-[#F7F7F8] hover:-translate-y-0.5
                          disabled:cursor-not-allowed disabled:opacity-50
                        "
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={saving}
                        className="
                          inline-flex items-center justify-center gap-2
                          rounded-full bg-[#0D0D0D] px-7 py-3 text-[13px]
                          font-semibold text-white
                          shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                          transition-all duration-200 hover:bg-[#222]
                          hover:-translate-y-0.5
                          focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
                          focus:ring-offset-2
                          disabled:cursor-not-allowed disabled:opacity-60
                          disabled:hover:translate-y-0
                        "
                      >
                        {saving ? (
                          <>
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            Saving...
                          </>
                        ) : (
                          <>
                            Save Changes{" "}
                            <span aria-hidden="true">→</span>
                          </>
                        )}
                      </button>

                    </div>

                  </form>
                )}

              </div>

            </>
          )}

        </div>
      </div>
    </div>
  );
};

/* ---------- Shared input style helper ---------- */

const getInputClass = (hasError) =>
  `w-full rounded-[14px] border bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium text-[#121212] placeholder:text-[#9CA3AF] transition-all duration-200 focus:outline-none focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 ${
    hasError
      ? "border-[#DC2626] bg-[#FEF2F2] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
      : "border-transparent hover:border-[#E5E7EB] focus:border-[#C83214] focus:ring-2 focus:ring-[#C83214]/15"
  }`;

/* ---------- Info field (View mode) ---------- */

const InfoField = ({ label, value, fullWidth }) => (
  <div
    className={`
      ${fullWidth ? "sm:col-span-2" : ""}
      rounded-[18px] bg-[#F7F7F8] p-4 transition-all duration-200
      hover:bg-[#F3F4F6]
    `}
  >
    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
      {label}
    </p>
    <p className="mt-1.5 break-words text-[14px] font-medium text-[#121212]">
      {value || "—"}
    </p>
  </div>
);

/* ---------- Field wrapper (Edit mode) ---------- */

const Field = ({ label, error, children, fullWidth }) => (
  <div className={fullWidth ? "sm:col-span-2" : ""}>
    <label className="mb-2 block text-[12px] font-semibold text-[#121212]">
      {label}
    </label>
    {children}
    {error && (
      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
        <span>↗</span> {error}
      </p>
    )}
  </div>
);

export default Profile;