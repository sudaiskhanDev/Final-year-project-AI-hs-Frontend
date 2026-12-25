
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Cropper from "react-easy-crop";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const GENDER_OPTIONS = [
  { value: "", label: "Select gender" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

// ============================================================
// CROP IMAGE HELPER
// ============================================================

const createCroppedImage = async (imageSrc, pixelCrop) => {
  const image = new Image();
  image.src = imageSrc;

  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Unable to crop image."));
          return;
        }

        resolve(
          new File([blob], "profile-picture.jpg", {
            type: "image/jpeg",
            lastModified: Date.now(),
          })
        );
      },
      "image/jpeg",
      0.92
    );
  });
};

// ============================================================
// MAIN PROFILE COMPONENT
// ============================================================

const Profile = () => {
  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_no: "",
    date_of_birth: "",
    gender: "",
    address: "",
    professional_headline: "",
    professional_summary: "",
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [cropImage, setCropImage] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropError, setCropError] = useState("");

  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // Picture already uploaded?
  const hasProfilePicture = Boolean(profile?.profile_picture);

  const profileImage =
    imagePreview || getImageUrl(profile?.profile_picture);

  function getImageUrl(image) {
    if (!image || typeof image !== "string") return "";

    if (/^https?:\/\//i.test(image)) {
      return image;
    }

    return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
  }

  // ============================================================
  // FETCH PROFILE
  // ============================================================

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  useEffect(() => {
    return () => {
      if (cropImage?.startsWith("blob:")) {
        URL.revokeObjectURL(cropImage);
      }
    };
  }, [cropImage]);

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

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        setErrorMessage("Session expired. Please login again.");
        return;
      }

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Failed to load profile.");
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
        professional_headline: p.professional_headline || "",
        professional_summary: p.professional_summary || "",
      });

    } catch (error) {
      setErrorMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // INPUT HANDLER
  // ============================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // ============================================================
  // SELECT IMAGE AND OPEN CROP MODAL
  // ============================================================

  const handleImageChange = (e) => {
    if (hasProfilePicture) {
      setErrorMessage(
        "Your profile picture is already uploaded and cannot be changed."
      );

      e.target.value = "";
      return;
    }

    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Image size must not exceed 10 MB.");
      e.target.value = "";
      return;
    }

    setErrorMessage("");
    setCropError("");

    const imageUrl = URL.createObjectURL(file);

    setCropImage(imageUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setCropModalOpen(true);
  };

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  // ============================================================
  // CONFIRM CROPPING
  // ============================================================

  const handleCropConfirm = async () => {
    if (hasProfilePicture) {
      setCropError("Profile picture cannot be changed.");
      return;
    }

    if (!cropImage || !croppedAreaPixels) {
      setCropError("Please select the crop area first.");
      return;
    }

    try {
      const croppedFile = await createCroppedImage(
        cropImage,
        croppedAreaPixels
      );

      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }

      const previewUrl = URL.createObjectURL(croppedFile);

      setSelectedImage(croppedFile);
      setImagePreview(previewUrl);
      setCropModalOpen(false);
      setCropError("");

    } catch {
      setCropError("Unable to crop image. Please try again.");
    }
  };

  const closeCropModal = () => {
    setCropModalOpen(false);
    setCropImage("");
    setCropError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeSelectedImage = () => {
    if (hasProfilePicture) return;

    setSelectedImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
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
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      errors.email = "Please enter a valid email.";
    }

    if (
      formData.phone_no.trim() &&
      !/^[+]?[\d\s\-()]{7,20}$/.test(formData.phone_no.trim())
    ) {
      errors.phone_no = "Please enter a valid phone number.";
    }

    if (formData.professional_headline.length > 150) {
      errors.professional_headline =
        "Headline cannot exceed 150 characters.";
    }

    return errors;
  };

  // ============================================================
  // SAVE PROFILE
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
        phone_no: formData.phone_no.trim() || "",
        date_of_birth: formData.date_of_birth || "",
        gender: formData.gender || "",
        address: formData.address.trim() || "",
        professional_headline:
          formData.professional_headline.trim() || "",
        professional_summary:
          formData.professional_summary.trim() || "",
      };

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      let body;

      // Upload picture only if no picture exists yet
      if (selectedImage && !hasProfilePicture) {
        const formDataToSend = new FormData();

        Object.entries(payload).forEach(([key, value]) => {
          formDataToSend.append(key, value);
        });

        formDataToSend.append("profile_picture", selectedImage);

        body = formDataToSend;

      } else {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(payload);
      }

      const response = await fetch(
        `${API_BASE_URL}/api/dashboards/candidate/my-profile/update/`,
        {
          method: "PATCH",
          headers,
          body,
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        setErrorMessage("Session expired. Please login again.");
        return;
      }

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Failed to update profile.");
      }

      setProfile(data.data);

      setFormData({
        full_name: data.data.full_name || "",
        email: data.data.email || "",
        phone_no: data.data.phone_no || "",
        date_of_birth: data.data.date_of_birth || "",
        gender: data.data.gender || "",
        address: data.data.address || "",
        professional_headline:
          data.data.professional_headline || "",
        professional_summary:
          data.data.professional_summary || "",
      });

      setSelectedImage(null);
      setImagePreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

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
        // Ignore localStorage errors
      }

    } catch (error) {
      setErrorMessage(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // CANCEL EDIT
  // ============================================================

  const handleCancel = () => {
    setFormData({
      full_name: profile?.full_name || "",
      email: profile?.email || "",
      phone_no: profile?.phone_no || "",
      date_of_birth: profile?.date_of_birth || "",
      gender: profile?.gender || "",
      address: profile?.address || "",
      professional_headline: profile?.professional_headline || "",
      professional_summary: profile?.professional_summary || "",
    });

    setSelectedImage(null);
    setImagePreview("");
    setFieldErrors({});
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ============================================================
  // AVATAR
  // ============================================================

  const Avatar = () => (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0D0D0D] text-[26px] font-bold text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)]">
      {profileImage ? (
        <img
          src={profileImage}
          alt="Candidate profile"
          className="h-full w-full object-cover"
        />
      ) : (
        profile?.full_name?.charAt(0)?.toUpperCase() || "U"
      )}
    </div>
  );

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F7F4F1] p-4 font-sans text-[#121212] md:p-10">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.08),transparent_62%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-center">

        <div className="w-full space-y-7 rounded-[24px] bg-white p-6 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-10">

          {/* LOADING */}
          {loading ? (
            <div className="space-y-6 py-10">
              <div className="h-7 w-40 animate-pulse rounded bg-[#F3F4F6]" />
              <div className="h-3 w-56 animate-pulse rounded bg-[#F3F4F6]" />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-20 animate-pulse rounded-[18px] bg-[#F7F7F8]"
                  />
                ))}
              </div>
            </div>

          ) : errorMessage && !profile ? (

            <div className="space-y-5 py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2] text-2xl font-bold text-[#DC2626]">
                !
              </div>

              <h3 className="text-[18px] font-bold">
                Unable to Load Profile
              </h3>

              <p className="mx-auto max-w-md text-[13px] leading-6 text-[#6B7280]">
                {errorMessage}
              </p>

              <button
                onClick={fetchProfile}
                className="rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px] font-semibold text-white"
              >
                Retry →
              </button>
            </div>

          ) : (
            <>

              {/* HEADER */}
              <div className="flex flex-col justify-between gap-4 border-b border-[#F3F4F6] pb-6 sm:flex-row sm:items-end">

                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                    Candidate Profile
                  </span>

                  <h2 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] sm:text-[32px]">
                    My Profile
                  </h2>

                  <p className="mt-1.5 text-[13px] text-[#6B7280]">
                    Manage your personal and professional information
                  </p>
                </div>

                {!isEditing ? (
                  <button
                    onClick={() => {
                      setSuccessMessage("");
                      setIsEditing(true);
                    }}
                    className="rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px] font-semibold text-white shadow-lg transition hover:bg-[#222]"
                  >
                    ✎ Edit Profile
                  </button>
                ) : (
                  <span className="rounded-full bg-[#FEF2F2] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C83214]">
                    Editing Mode
                  </span>
                )}

              </div>

              {/* SUCCESS MESSAGE */}
              {successMessage && (
                <div className="flex items-start gap-3 rounded-[16px] border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3">
                  <span className="font-bold text-[#16A34A]">✓</span>

                  <span className="flex-1 text-[12px] font-medium text-[#16A34A]">
                    {successMessage}
                  </span>

                  <button
                    onClick={() => setSuccessMessage("")}
                    className="text-[11px] text-[#16A34A]"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* ERROR MESSAGE */}
              {errorMessage && (
                <div className="flex items-start gap-3 rounded-[16px] border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3">
                  <span className="font-bold text-[#DC2626]">!</span>

                  <span className="flex-1 text-[12px] text-[#DC2626]">
                    {errorMessage}
                  </span>

                  <button
                    onClick={() => setErrorMessage("")}
                    className="text-[11px] text-[#DC2626]"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* VIEW MODE */}
              {!isEditing ? (

                <div className="space-y-6">

                  <div className="flex flex-col gap-4 border-b border-[#F3F4F6] pb-6 sm:flex-row sm:items-center">

                    <Avatar />

                    <div className="min-w-0">
                      <h3 className="truncate text-[19px] font-bold">
                        {profile?.full_name}
                      </h3>

                      <p className="mt-0.5 truncate text-[13px] text-[#6B7280]">
                        {profile?.email}
                      </p>

                      <span className="mt-2 inline-flex rounded-full bg-[#FEF2F2] px-3 py-1 text-[10px] font-semibold uppercase text-[#C83214]">
                        {profile?.role || "Candidate"}
                      </span>
                    </div>

                  </div>

                  {/* PERSONAL INFORMATION */}
                  <div>
                    <h3 className="mb-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                      Personal Information
                    </h3>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                      <InfoField label="Full Name" value={profile?.full_name} />
                      <InfoField label="Email" value={profile?.email} />
                      <InfoField label="Phone" value={profile?.phone_no} />
                      <InfoField label="Date of Birth" value={profile?.date_of_birth} />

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

                  {/* PROFESSIONAL INFORMATION */}
                  <div className="border-t border-[#F3F4F6] pt-6">
                    <h3 className="mb-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                      Professional Information
                    </h3>

                    <div className="grid grid-cols-1 gap-3">

                      <InfoField
                        label="Professional Headline"
                        value={profile?.professional_headline}
                        fullWidth
                      />

                      <InfoField
                        label="Professional Summary"
                        value={profile?.professional_summary}
                        fullWidth
                      />

                    </div>
                  </div>

                </div>

              ) : (

                /* EDIT MODE */
                <form onSubmit={handleSave} className="space-y-6" noValidate>

                  {/* PROFILE PICTURE */}
                  <div className="rounded-[20px] border border-[#E5E7EB] bg-[#FAFAFA] p-5">

                    <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                      Profile Picture
                    </p>

                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#0D0D0D] text-[28px] font-bold text-white shadow-md">
                        {profileImage ? (
                          <img
                            src={profileImage}
                            alt="Profile preview"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          profile?.full_name?.charAt(0)?.toUpperCase() || "U"
                        )}
                      </div>

                      <div className="flex-1 space-y-3">

                        {hasProfilePicture ? (
                          <>
                            <div className="flex items-center gap-2">
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ECFDF5] text-[12px] font-bold text-[#16A34A]">
                                ✓
                              </span>

                              <p className="text-[14px] font-semibold text-[#121212]">
                                Profile Picture Verified for Your Account
                              </p>
                            </div>

                            <p className="text-[12px] leading-5 text-[#8A8A8A]">
                              Your profile picture has already been uploaded.
                              For candidate identity verification, changing
                              or replacing this picture is not allowed.
                            </p>

                            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-[11px] font-semibold text-[#6B7280]">
                              <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                              Picture Locked
                            </span>
                          </>

                        ) : (
                          <>
                            <p className="text-[14px] font-semibold">
                              Upload and crop your profile picture
                            </p>

                            <p className="text-[12px] leading-5 text-[#8A8A8A]">
                              Choose an image, adjust its position and zoom,
                              then confirm your square crop. Once uploaded,
                              you will not be able to change it.
                            </p>

                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleImageChange}
                              disabled={saving}
                              className="hidden"
                              id="profile-picture-input"
                            />

                            <div className="flex flex-wrap gap-3">

                              <label
                                htmlFor="profile-picture-input"
                                className="inline-flex cursor-pointer items-center rounded-full bg-[#0D0D0D] px-5 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[#333]"
                              >
                                ↑ Choose Image
                              </label>

                              {selectedImage && (
                                <button
                                  type="button"
                                  onClick={removeSelectedImage}
                                  disabled={saving}
                                  className="rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-[12px] font-medium text-[#6B7280] hover:bg-[#F3F4F6]"
                                >
                                  Remove Selection
                                </button>
                              )}

                            </div>

                            {selectedImage && (
                              <p className="break-all text-[11px] font-medium text-[#16A34A]">
                                Cropped image: {selectedImage.name}
                              </p>
                            )}
                          </>
                        )}

                      </div>
                    </div>
                  </div>

                  {/* PERSONAL INFORMATION */}
                  <div>
                    <h3 className="mb-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                      Personal Information
                    </h3>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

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
                  </div>

                  {/* PROFESSIONAL INFORMATION */}
                  <div className="border-t border-[#F3F4F6] pt-6">
                    <div className="mb-4">
                      <h3 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                        Professional Information
                      </h3>

                      <p className="mt-1.5 text-[12px] leading-5 text-[#8A8A8A]">
                        Introduce your professional background and highlight
                        your expertise to potential employers.
                      </p>
                    </div>

                    <div className="space-y-4">

                      <Field
                        label="Professional Headline"
                        error={fieldErrors.professional_headline}
                      >
                        <input
                          type="text"
                          name="professional_headline"
                          value={formData.professional_headline}
                          onChange={handleChange}
                          disabled={saving}
                          maxLength={150}
                          placeholder="e.g. Full Stack Developer | React & Django"
                          className={getInputClass(
                            !!fieldErrors.professional_headline
                          )}
                        />

                        <p className="mt-1.5 text-right text-[11px] text-[#9CA3AF]">
                          {formData.professional_headline.length}/150
                        </p>
                      </Field>

                      <Field label="Professional Summary">
                        <textarea
                          name="professional_summary"
                          value={formData.professional_summary}
                          onChange={handleChange}
                          disabled={saving}
                          rows={5}
                          maxLength={2000}
                          placeholder="Write a brief introduction about your professional background, technical skills, experience, achievements, and career goals..."
                          className={`${getInputClass(false)} resize-y`}
                        />

                        <p className="mt-1.5 text-right text-[11px] text-[#9CA3AF]">
                          {formData.professional_summary.length}/2000
                        </p>
                      </Field>

                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex items-center justify-end gap-3 border-t border-[#F3F4F6] pt-6">

                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={saving}
                      className="rounded-full border border-[#E5E7EB] bg-white px-6 py-3 text-[13px] font-medium shadow-sm hover:bg-[#F7F7F8] disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-7 py-3 text-[13px] font-semibold text-white shadow-lg transition hover:bg-[#222] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? (
                        <>
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Saving...
                        </>
                      ) : (
                        <>Save Changes →</>
                      )}
                    </button>

                  </div>

                </form>
              )}

            </>
          )}

        </div>
      </div>

      {/* ========================================================
          IMAGE CROP MODAL
      ======================================================== */}

      {cropModalOpen && cropImage && !hasProfilePicture && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div className="w-full max-w-xl overflow-hidden rounded-[24px] bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-[#F0F0F0] px-6 py-5">

              <div>
                <h3 className="text-[18px] font-bold text-[#121212]">
                  Crop Profile Picture
                </h3>

                <p className="mt-1 text-[12px] text-[#888888]">
                  Adjust your image to fit perfectly.
                </p>
              </div>

              <button
                type="button"
                onClick={closeCropModal}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F4F6] text-[20px] text-[#555] hover:bg-[#E5E7EB]"
              >
                ×
              </button>

            </div>

            {/* CROP AREA */}
            <div className="relative mx-5 mt-5 h-[320px] overflow-hidden rounded-[16px] bg-[#171717] sm:h-[380px]">

              <Cropper
                image={cropImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={true}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
                minZoom={1}
                maxZoom={3}
              />

            </div>

            {/* ZOOM CONTROL */}
            <div className="px-6 pt-6">

              <div className="mb-3 flex items-center justify-between">
                <label className="text-[12px] font-semibold text-[#555]">
                  Adjust Zoom
                </label>

                <span className="text-[12px] font-semibold text-[#121212]">
                  {zoom.toFixed(1)}x
                </span>
              </div>

              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full cursor-pointer accent-[#121212]"
              />

              <div className="mt-2 flex justify-between text-[10px] text-[#999]">
                <span>1x</span>
                <span>3x</span>
              </div>

              {cropError && (
                <p className="mt-3 text-[12px] text-[#DC2626]">
                  {cropError}
                </p>
              )}

            </div>

            {/* MODAL FOOTER */}
            <div className="mt-5 flex items-center justify-end gap-3 border-t border-[#F0F0F0] px-6 py-5">

              <button
                type="button"
                onClick={closeCropModal}
                className="rounded-full border border-[#E5E7EB] px-5 py-2.5 text-[12px] font-semibold text-[#555] hover:bg-[#F7F7F8]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCropConfirm}
                className="rounded-full bg-[#0D0D0D] px-6 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[#333]"
              >
                Confirm Crop ✓
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

// ============================================================
// SHARED INPUT STYLE
// ============================================================

const getInputClass = (hasError) =>
  `w-full rounded-[14px] border bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium text-[#121212] placeholder:text-[#9CA3AF] transition-all duration-200 focus:outline-none focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 ${
    hasError
      ? "border-[#DC2626] bg-[#FEF2F2] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
      : "border-transparent hover:border-[#E5E7EB] focus:border-[#C83214] focus:ring-2 focus:ring-[#C83214]/15"
  }`;

// ============================================================
// INFO FIELD
// ============================================================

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

    <p className="mt-1.5 whitespace-pre-wrap break-words text-[14px] font-medium leading-6 text-[#121212]">
      {value || "—"}
    </p>
  </div>
);

// ============================================================
// FIELD WRAPPER
// ============================================================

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
