
"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Cropper from "react-easy-crop";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const initialForm = {
  user: "",
  date_of_birth: "",
  gender: "",
  address: "",
  professional_headline: "",
  professional_summary: "",
};

// ============================================================
// IMAGE URL HELPER
// ============================================================

const getImageUrl = (image) => {
  if (!image || typeof image !== "string") return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};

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
          new File([blob], "candidate-profile.jpg", {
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
// MAIN COMPONENT
// ============================================================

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

  // Image states
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Crop states
  const [cropImage, setCropImage] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropError, setCropError] = useState("");

  const fileInputRef = useRef(null);

  // ============================================================
  // HEADERS
  // ============================================================

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  });

  const getErrorMessage = (data) => {
    if (typeof data === "string") return data;
    if (data?.message) return data.message;

    if (data?.errors) {
      return Object.values(data.errors).flat().join(", ");
    }

    if (data && typeof data === "object") {
      return Object.entries(data)
        .map(([key, value]) => {
          const message = Array.isArray(value)
            ? value.join(", ")
            : String(value);

          return `${key}: ${message}`;
        })
        .join(" | ");
    }

    return "Something went wrong.";
  };

  // ============================================================
  // CLEANUP OBJECT URLS
  // ============================================================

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

  // ============================================================
  // GET CANDIDATE NAME
  // ============================================================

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

  // ============================================================
  // FETCH CANDIDATE PROFILES
  // ============================================================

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

  // ============================================================
  // FETCH CANDIDATE USERS
  // ============================================================

  const fetchCandidateUsers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/`, {
        headers: getHeaders(),
        credentials: "include",
      });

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

  // ============================================================
  // INPUT CHANGE
  // ============================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ============================================================
  // RESET IMAGE STATES
  // ============================================================

  const resetImage = () => {
    setSelectedImage(null);
    setImagePreview("");
    setCropImage("");
    setCropModalOpen(false);
    setCropError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ============================================================
  // OPEN CREATE FORM
  // ============================================================

  const handleCreate = () => {
    resetImage();

    setEditingProfile(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // ============================================================
  // OPEN EDIT FORM
  // ============================================================

  const handleEdit = async (profile) => {
    try {
      setError("");
      setSuccess("");
      resetImage();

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
        user: data.user ?? data.user_id ?? "",
        date_of_birth: data.date_of_birth || "",
        gender: data.gender || "",
        address: data.address || "",
        professional_headline: data.professional_headline || "",
        professional_summary: data.professional_summary || "",
      });

      setShowForm(true);
    } catch (err) {
      setError(err.message);
    }
  };

  // ============================================================
  // SELECT IMAGE
  // ============================================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must not exceed 10 MB.");
      e.target.value = "";
      return;
    }

    setError("");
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
  // CONFIRM CROP
  // ============================================================

  const handleCropConfirm = async () => {
    if (!cropImage || !croppedAreaPixels) {
      setCropError("Please select the crop area first.");
      return;
    }

    try {
      const croppedFile = await createCroppedImage(
        cropImage,
        croppedAreaPixels
      );

      setSelectedImage(croppedFile);
      setImagePreview(URL.createObjectURL(croppedFile));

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

  // ============================================================
  // REMOVE SELECTED IMAGE
  // ============================================================

  const removeSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ============================================================
  // CREATE / UPDATE PROFILE
  // ============================================================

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
        date_of_birth: formData.date_of_birth || "",
        gender: formData.gender || "",
        address: formData.address || "",
        professional_headline: formData.professional_headline || "",
        professional_summary: formData.professional_summary || "",
      };

      if (!isEditing) {
        payload.user_id = Number(formData.user);
      }

      let body;
      const headers = getHeaders();

      if (selectedImage) {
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

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers,
        credentials: "include",
        body,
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
      resetImage();

      await fetchProfiles();
      await fetchCandidateUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // DELETE PROFILE
  // ============================================================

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

  // ============================================================
  // CLOSE FORM
  // ============================================================

  const closeForm = () => {
    setShowForm(false);
    setEditingProfile(null);
    setFormData(initialForm);
    resetImage();
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen text-[#1A1817]">

      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm text-[#7D7B78]">
            Admin Workspace / Candidate Profiles
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">
            Manage Candidate Profiles
          </h1>

          <p className="mt-2 text-sm text-[#7D7B78]">
            Manage registered candidate profiles and profile pictures on JobNest.
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="rounded-full bg-[#281E1C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#40312D]"
        >
          + Add Candidate Profile
        </button>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-2xl border border-white bg-white/70 p-4 text-sm text-[#281E1C]">
          {success}
        </div>
      )}

      {/* PROFILES TABLE */}
      <div className="overflow-hidden rounded-[28px] border border-white/80 bg-white/65 shadow-[0_20px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl">

        <div className="flex items-center justify-between border-b border-[#1A1817]/5 p-6">
          <div>
            <h2 className="text-lg font-semibold">
              All Candidate Profiles
            </h2>

            <p className="mt-1 text-sm text-[#7D7B78]">
              Total Candidates: {profiles.length}
            </p>
          </div>

          <button
            onClick={() => {
              fetchProfiles();
              fetchCandidateUsers();
            }}
            className="text-sm font-medium text-[#281E1C] hover:underline"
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
                  <th className="px-6 py-4">Picture</th>
                  <th className="px-6 py-4">Candidate Name</th>
                  <th className="px-6 py-4">User ID</th>
                  <th className="px-6 py-4">Professional Headline</th>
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
                    className="border-t border-[#1A1817]/5 transition hover:bg-white/50"
                  >

                    {/* PROFILE PICTURE */}
                    <td className="px-6 py-4">
                      <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-[#EAEAE8] text-sm font-semibold text-[#281E1C]">
                        {profile.profile_picture ? (
                          <img
                            src={getImageUrl(profile.profile_picture)}
                            alt={getCandidateName(profile)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          getCandidateName(profile).charAt(0).toUpperCase()
                        )}
                      </div>
                    </td>

                    {/* NAME */}
                    <td className="px-6 py-4 text-sm font-medium text-[#281E1C]">
                      {getCandidateName(profile)}
                    </td>

                    {/* USER ID */}
                    <td className="px-6 py-4 text-sm">
                      {profile.user}
                    </td>

                    {/* PROFESSIONAL HEADLINE */}
                    <td className="max-w-[220px] px-6 py-4 text-sm text-[#7D7B78]">
                      <span className="block truncate">
                        {profile.professional_headline || "-"}
                      </span>
                    </td>

                    {/* DOB */}
                    <td className="px-6 py-4 text-sm text-[#7D7B78]">
                      {profile.date_of_birth || "-"}
                    </td>

                    {/* GENDER */}
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-[#EAEAE8] px-3 py-1 text-xs font-medium capitalize text-[#281E1C]">
                        {profile.gender || "-"}
                      </span>
                    </td>

                    {/* ADDRESS */}
                    <td className="max-w-[200px] truncate px-6 py-4 text-sm text-[#7D7B78]">
                      {profile.address || "-"}
                    </td>

                    {/* CREATED AT */}
                    <td className="px-6 py-4 text-sm text-[#7D7B78]">
                      {profile.created_at
                        ? new Date(profile.created_at).toLocaleDateString()
                        : "-"}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => handleEdit(profile)}
                          className="rounded-full bg-[#EAEAE8] px-4 py-2 text-xs font-medium text-[#281E1C] transition hover:bg-[#DCDCD8]"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(profile.candidate_id)}
                          className="rounded-full bg-[#F4EDEC] px-4 py-2 text-xs font-medium text-[#7A3028] transition hover:bg-[#EBDAD7]"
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

      {/* ========================================================
          CREATE / EDIT MODAL
      ======================================================== */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1817]/30 p-4 backdrop-blur-sm">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-white bg-[#F7F7F5] p-7 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">

            {/* MODAL HEADER */}
            <div className="mb-7 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">
                  {editingProfile
                    ? "Edit Candidate Profile"
                    : "Create Candidate Profile"}
                </h2>

                <p className="mt-1 text-sm text-[#7D7B78]">
                  Manage candidate information and profile picture.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#281E1C] transition hover:bg-[#EAEAE8]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* PROFILE PICTURE */}
              <div className="rounded-[20px] border border-[#E2E1DE] bg-white/70 p-5">

                <label className="mb-4 block text-sm font-semibold">
                  Candidate Profile Picture
                </label>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#EAEAE8] text-2xl font-semibold text-[#281E1C] shadow-md">

                    {imagePreview || editingProfile?.profile_picture ? (
                      <img
                        src={
                          imagePreview ||
                          getImageUrl(editingProfile?.profile_picture)
                        }
                        alt="Candidate profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      editingProfile
                        ? getCandidateName(editingProfile).charAt(0).toUpperCase()
                        : "?"
                    )}

                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="text-sm font-medium">
                      Upload candidate picture
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#7D7B78]">
                      Select an image, crop it into a square, and adjust its zoom.
                      Maximum original file size: 10 MB.
                    </p>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      disabled={saving}
                      className="hidden"
                      id="admin-candidate-picture"
                    />

                    <div className="mt-3 flex flex-wrap gap-2">

                      <label
                        htmlFor="admin-candidate-picture"
                        className="cursor-pointer rounded-full bg-[#281E1C] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#40312D]"
                      >
                        + Choose Image
                      </label>

                      {selectedImage && (
                        <button
                          type="button"
                          onClick={removeSelectedImage}
                          disabled={saving}
                          className="rounded-full border border-[#D8D6D2] bg-white px-4 py-2.5 text-xs font-medium text-[#7A3028] hover:bg-[#F4EDEC]"
                        >
                          Remove Selection
                        </button>
                      )}

                    </div>

                    {selectedImage && (
                      <p className="mt-2 break-all text-xs text-green-700">
                        Cropped image ready to upload.
                      </p>
                    )}

                  </div>
                </div>
              </div>

              {/* SELECT CANDIDATE USER */}
              {!editingProfile && (
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Select Candidate User
                  </label>

                  <select
                    name="user"
                    value={formData.user}
                    onChange={handleChange}
                    required
                    disabled={saving}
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

              {/* DATE OF BIRTH */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Date of Birth
                </label>

                <input
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                />
              </div>

              {/* GENDER */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Gender
                </label>

                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* ADDRESS */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Address
                </label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  disabled={saving}
                  className="w-full resize-none rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                  placeholder="Enter candidate address"
                />
              </div>

              {/* PROFESSIONAL HEADLINE */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium">
                    Professional Headline
                  </label>

                  <span className="text-xs text-[#7D7B78]">
                    {formData.professional_headline.length}/150
                  </span>
                </div>

                <input
                  type="text"
                  name="professional_headline"
                  value={formData.professional_headline}
                  onChange={handleChange}
                  maxLength={150}
                  disabled={saving}
                  placeholder="e.g. Full Stack Python Developer"
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                />
              </div>

              {/* PROFESSIONAL SUMMARY */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium">
                    Professional Summary
                  </label>

                  <span className="text-xs text-[#7D7B78]">
                    {formData.professional_summary.length}/2000
                  </span>
                </div>

                <textarea
                  name="professional_summary"
                  value={formData.professional_summary}
                  onChange={handleChange}
                  rows={5}
                  maxLength={2000}
                  disabled={saving}
                  placeholder="Describe the candidate's professional background, expertise and career interests..."
                  className="w-full resize-y rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                />
              </div>

              {/* ACTIONS */}
              <div className="flex gap-3 pt-4">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 rounded-full border border-[#D8D6D2] py-3 text-sm font-medium text-[#281E1C] hover:bg-white disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-[#281E1C] py-3 text-sm font-medium text-white transition hover:bg-[#40312D] disabled:opacity-50"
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

      {/* ========================================================
          IMAGE CROP MODAL
      ======================================================== */}

      {cropModalOpen && cropImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div className="w-full max-w-xl overflow-hidden rounded-[24px] bg-white shadow-2xl">

            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-[#F0F0F0] px-6 py-5">

              <div>
                <h3 className="text-lg font-bold text-[#121212]">
                  Crop Candidate Picture
                </h3>

                <p className="mt-1 text-xs text-[#888888]">
                  Drag the image and adjust zoom to fit perfectly.
                </p>
              </div>

              <button
                type="button"
                onClick={closeCropModal}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F4F6] text-xl text-[#555] hover:bg-[#E5E7EB]"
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
                showGrid
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
                minZoom={1}
                maxZoom={3}
              />

            </div>

            {/* ZOOM */}
            <div className="px-6 pt-6">

              <div className="mb-3 flex justify-between">
                <label className="text-xs font-semibold text-[#555]">
                  Adjust Zoom
                </label>

                <span className="text-xs font-semibold text-[#121212]">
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
                <p className="mt-3 text-xs text-red-600">
                  {cropError}
                </p>
              )}

            </div>

            {/* FOOTER */}
            <div className="mt-5 flex justify-end gap-3 border-t border-[#F0F0F0] px-6 py-5">

              <button
                type="button"
                onClick={closeCropModal}
                className="rounded-full border border-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-[#555] hover:bg-[#F7F7F8]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCropConfirm}
                className="rounded-full bg-[#0D0D0D] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#333]"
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

export default CandidateProfiles;
