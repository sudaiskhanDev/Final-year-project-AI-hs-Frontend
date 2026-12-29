
"use client";

import React, { useState, useEffect } from "react";
import CVParserModal from "./CVParserModal";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const API_URL = `${API_BASE_URL}/api/dashboards/candidate/my-resumes`;

const Resumes = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedResume, setSelectedResume] = useState(null);
  const [replacingId, setReplacingId] = useState(null);

  // CV Parser Modal State
  const [parserResume, setParserResume] = useState(null);

  const getToken = () => localStorage.getItem("accessToken");

  const getHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
  });

  // --------------------------------
  // 1. GET: Fetch all candidate resumes
  // --------------------------------

  const fetchResumes = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/`, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch resumes.");
      }

      setResumes(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // 2. POST: Upload new resume
  // --------------------------------

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      setError("Please select a resume file.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API_URL}/upload/`, {
        method: "POST",
        headers: getHeaders(),
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || JSON.stringify(result.data));
      }

      setMessage("Resume uploaded successfully!");
      setSelectedFile(null);
      e.target.reset();

      await fetchResumes();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // --------------------------------
  // 3. GET: Fetch specific resume
  // --------------------------------

  const handleView = async (resumeId) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${resumeId}/`, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to fetch resume.");
      }

      setSelectedResume(result.data);
    } catch (err) {
      setError(err.message);
    }
  };

  // --------------------------------
  // 4. PATCH: Replace existing resume file
  // --------------------------------

  const handleReplace = async (resumeId, file) => {
    if (!file) return;

    try {
      setReplacingId(resumeId);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_URL}/${resumeId}/update/`, {
        method: "PATCH",
        headers: getHeaders(),
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || JSON.stringify(result.data));
      }

      setMessage("Resume replaced successfully!");

      await fetchResumes();

      if (selectedResume?.resume_id === resumeId) {
        setSelectedResume(result.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setReplacingId(null);
    }
  };

  // --------------------------------
  // 5. DELETE: Delete candidate resume
  // --------------------------------

  const handleDelete = async (resumeId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resume?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${resumeId}/delete/`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete resume.");
      }

      setMessage("Resume deleted successfully!");

      setResumes((prev) =>
        prev.filter((resume) => resume.resume_id !== resumeId)
      );

      if (selectedResume?.resume_id === resumeId) {
        setSelectedResume(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // --------------------------------
  // 6. Open CV Parser Modal
  // --------------------------------

  const handleOpenParser = (resume) => {
    setError("");
    setParserResume(resume);
  };

  // --------------------------------
  // 7. Close CV Parser Modal
  // --------------------------------

  const handleCloseParser = () => {
    setParserResume(null);
  };

  // --------------------------------
  // Load resumes on component mount
  // --------------------------------

  useEffect(() => {
    fetchResumes();
  }, []);

  // --------------------------------
  // Helper: derive file extension badge
  // --------------------------------

  const getFileBadge = (fileName = "") => {
    const ext = fileName.split(".").pop()?.toUpperCase();

    if (ext === "PDF") return "PDF";
    if (ext === "DOCX" || ext === "DOC") return "DOC";

    return "DOC";
  };

  // --------------------------------
  // RENDER
  // --------------------------------

  return (
    <>
      <div className="relative min-h-screen overflow-hidden bg-[#F7F4F1] p-4 font-sans text-[#121212] md:p-10">

        {/* Subtle top crimson glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.08),transparent_62%)]"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-center">

          {/* MAIN WHITE CARD */}
          <div className="w-full space-y-7 rounded-[24px] bg-white p-6 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-10">

            {/* HEADER ROW */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#F3F4F6] pb-6 sm:flex-row sm:items-end">

              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                  Candidate Documents
                </span>

                <h2 className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#121212] sm:text-[32px]">
                  My Resumes
                </h2>

                <p className="mt-1.5 text-[13px] text-[#6B7280]">
                  Upload and manage your resumes in one place.
                </p>
              </div>

              {/* Count pill */}
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FEF2F2] px-3.5 py-1.5 text-[11px] font-semibold text-[#C83214]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                {resumes.length} {resumes.length === 1 ? "Resume" : "Resumes"}
              </span>
            </div>

            {/* ALERTS */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-[16px] border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-[11px] font-bold text-white">
                  !
                </span>

                <span className="flex-1 pt-0.5 text-[12px] font-medium leading-5 text-[#DC2626]">
                  {error}
                </span>

                <button
                  type="button"
                  onClick={() => setError("")}
                  className="text-[11px] font-medium text-[#DC2626] underline-offset-2 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {message && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-[16px] border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-[11px] font-bold text-white">
                  ✓
                </span>

                <span className="flex-1 pt-0.5 text-[12px] font-medium leading-5 text-[#16A34A]">
                  {message}
                </span>

                <button
                  type="button"
                  onClick={() => setMessage("")}
                  className="text-[11px] font-medium text-[#16A34A] underline-offset-2 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* UPLOAD NEW RESUME */}
            <form
              onSubmit={handleUpload}
              className="space-y-4 rounded-[20px] bg-[#F7F7F8] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
                  Upload New Resume
                </h3>

                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                  PDF or DOCX · Max 5 MB
                </span>
              </div>

              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">

                {/* File picker */}
                <label
                  className={`
                    flex flex-1 cursor-pointer items-center justify-between
                    rounded-[14px] border px-4 py-3 transition-all duration-200
                    ${
                      selectedFile
                        ? "border-[#C83214] bg-[#FEF2F2]"
                        : "border-transparent bg-white hover:border-[#E5E7EB]"
                    }
                  `}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`
                        flex h-7 w-7 shrink-0 items-center justify-center rounded-full
                        transition-colors duration-200
                        ${
                          selectedFile
                            ? "bg-[#C83214] text-white"
                            : "bg-[#F7F7F8] text-[#121212]"
                        }
                      `}
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </span>

                    <span
                      className={`truncate text-[13px] ${
                        selectedFile
                          ? "font-semibold text-[#121212]"
                          : "font-medium text-[#6B7280]"
                      }`}
                    >
                      {selectedFile
                        ? selectedFile.name
                        : "Choose a resume file..."}
                    </span>
                  </span>

                  <span className="ml-3 shrink-0 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#121212]">
                    Browse
                  </span>

                  <input
                    type="file"
                    accept=".pdf,.docx"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>

                {/* Upload button */}
                <button
                  type="submit"
                  disabled={uploading}
                  className="
                    inline-flex shrink-0 items-center justify-center gap-2
                    rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px]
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
                  {uploading ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      Upload Resume{" "}
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* RESUME LIST */}
            <div className="space-y-4">
              <h3 className="text-[15px] font-bold tracking-[-0.01em] text-[#121212]">
                Your Uploaded Resumes
              </h3>

              {/* Loading state */}
              {loading ? (
                <div className="space-y-2.5">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 rounded-[18px] bg-[#F7F7F8] p-4"
                    >
                      <div className="h-11 w-11 animate-pulse rounded-full bg-[#E5E7EB]" />

                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-2/3 animate-pulse rounded bg-[#E5E7EB]" />
                        <div className="h-2.5 w-1/3 animate-pulse rounded bg-[#E5E7EB]" />
                      </div>

                      <div className="h-9 w-32 animate-pulse rounded-full bg-[#E5E7EB]" />
                    </div>
                  ))}
                </div>
              ) : resumes.length === 0 ? (

                /* Empty state */
                <div className="rounded-[18px] border-2 border-dashed border-[#E5E7EB] bg-[#F7F7F8] px-6 py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#9CA3AF] shadow-sm">
                    <svg
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>

                  <p className="mt-4 text-[14px] font-semibold text-[#121212]">
                    No resumes uploaded yet
                  </p>

                  <p className="mt-1 text-[12px] text-[#6B7280]">
                    Upload your first resume above to get started.
                  </p>
                </div>

              ) : (

                /* Resume rows */
                <div className="space-y-2.5">
                  {resumes.map((resume) => (
                    <div
                      key={resume.resume_id}
                      className="
                        flex flex-col gap-4 rounded-[18px] bg-[#F7F7F8] p-4
                        transition-all duration-200 hover:bg-[#F3F4F6]
                        sm:flex-row sm:items-center sm:justify-between
                      "
                    >
                      {/* Left: badge + file info */}
                      <div className="flex min-w-0 items-center gap-3.5">

                        {/* File badge */}
                        <div
                          className="
                            flex h-11 w-11 shrink-0 items-center justify-center
                            rounded-full bg-[#0D0D0D] text-[9px] font-bold
                            uppercase tracking-wider text-white
                          "
                        >
                          {getFileBadge(resume.file_name)}
                        </div>

                        <div className="min-w-0">
                          <h4 className="truncate text-[13px] font-semibold text-[#121212]">
                            {resume.file_name}
                          </h4>

                          <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                            Uploaded:{" "}
                            {resume.uploaded_at
                              ? new Date(
                                  resume.uploaded_at
                                ).toLocaleDateString()
                              : "N/A"}
                          </p>
                        </div>
                      </div>

                      {/* Right: action buttons */}
                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">

                        {/* Parse CV */}
                        <button
                          type="button"
                          onClick={() => handleOpenParser(resume)}
                          className="
                            inline-flex items-center gap-1.5 rounded-full
                            bg-[#281E1C] px-4 py-2 text-[12px]
                            font-semibold text-white shadow-sm
                            transition-all duration-200
                            hover:bg-[#C83214] hover:-translate-y-0.5
                          "
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 3v3" />
                            <path d="M18.5 5.5 16.4 7.6" />
                            <path d="M21 12h-3" />
                            <path d="M5.5 5.5 7.6 7.6" />
                            <path d="M6 12H3" />
                            <path d="M8 17h8" />
                            <path d="M9 21h6" />
                            <path d="M8 14a4 4 0 1 1 8 0c0 1.2-.5 2-1.5 3h-5C8.5 16 8 15.2 8 14Z" />
                          </svg>
                          Parse CV
                        </button>

                        {/* View Details */}
                        <button
                          type="button"
                          onClick={() => handleView(resume.resume_id)}
                          className="
                            inline-flex items-center gap-1.5 rounded-full
                            border border-[#E5E7EB] bg-white px-4 py-2
                            text-[12px] font-medium text-[#121212]
                            shadow-sm transition-all duration-200
                            hover:bg-white hover:-translate-y-0.5
                          "
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          View
                        </button>

                        {/* Replace File */}
                        <label
                          className="
                            inline-flex cursor-pointer items-center gap-1.5
                            rounded-full border border-[#E5E7EB] bg-white
                            px-4 py-2 text-[12px] font-medium text-[#121212]
                            shadow-sm transition-all duration-200
                            hover:bg-[#F7F7F8] hover:-translate-y-0.5
                          "
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                          </svg>

                          {replacingId === resume.resume_id
                            ? "Replacing..."
                            : "Replace"}

                          <input
                            type="file"
                            accept=".pdf,.docx"
                            className="hidden"
                            disabled={replacingId === resume.resume_id}
                            onChange={(e) => {
                              const file = e.target.files[0];

                              if (file) {
                                handleReplace(resume.resume_id, file);
                              }

                              e.target.value = "";
                            }}
                          />
                        </label>

                        {/* Delete */}
                        <button
                          type="button"
                          onClick={() => handleDelete(resume.resume_id)}
                          className="
                            inline-flex items-center gap-1.5 rounded-full
                            bg-[#FEF2F2] px-4 py-2 text-[12px] font-medium
                            text-[#DC2626] transition-all duration-200
                            hover:bg-[#FEE2E2] hover:-translate-y-0.5
                          "
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          </svg>
                          Delete
                        </button>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SELECTED RESUME DETAILS */}
            {selectedResume && (
              <div className="space-y-5 rounded-[20px] border border-[#E5E7EB] bg-[#F7F7F8] p-6">

                {/* Header row */}
                <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
                      Preview
                    </p>

                    <h3 className="mt-1 text-[17px] font-bold tracking-[-0.01em] text-[#121212]">
                      Resume Details
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedResume(null)}
                    aria-label="Close details"
                    className="
                      flex h-9 w-9 items-center justify-center rounded-full
                      border border-[#E5E7EB] bg-white text-[#121212]
                      shadow-sm transition-all duration-200
                      hover:bg-white hover:-translate-y-0.5
                    "
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 6 12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <div className="rounded-[14px] bg-white p-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                      Resume ID
                    </p>

                    <p className="mt-1 text-[13px] font-semibold tabular-nums text-[#121212]">
                      #{selectedResume.resume_id}
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-white p-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                      File Name
                    </p>

                    <p className="mt-1 break-all text-[13px] font-semibold text-[#121212]">
                      {selectedResume.file_name}
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-white p-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                      Uploaded At
                    </p>

                    <p className="mt-1 text-[13px] font-semibold text-[#121212]">
                      {selectedResume.uploaded_at
                        ? new Date(
                            selectedResume.uploaded_at
                          ).toLocaleString()
                        : "N/A"}
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-white p-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                      Candidate
                    </p>

                    <p className="mt-1 text-[13px] font-semibold text-[#121212]">
                      {selectedResume.full_name || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-white p-3.5 sm:col-span-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                      Email
                    </p>

                    <p className="mt-1 break-all text-[13px] font-semibold text-[#121212]">
                      {selectedResume.email || "N/A"}
                    </p>
                  </div>
                </div>

                {/* Open file CTA */}
                <div className="pt-1">
                  <a
                    href={
                      selectedResume.file_path?.startsWith("http")
                        ? selectedResume.file_path
                        : `${API_BASE_URL}${selectedResume.file_path}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="
                      inline-flex items-center gap-2 rounded-full
                      bg-[#0D0D0D] px-6 py-3 text-[13px] font-semibold
                      text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                      transition-all duration-200 hover:bg-[#222]
                      hover:-translate-y-0.5
                      focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
                      focus:ring-offset-2
                    "
                  >
                    Open Resume File{" "}
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==========================================================
          CV PARSER MODAL COMPONENT
      ========================================================== */}

      {parserResume && (
        <CVParserModal
          resume={parserResume}
          onClose={handleCloseParser}
        />
      )}
    </>
  );
};

export default Resumes;
