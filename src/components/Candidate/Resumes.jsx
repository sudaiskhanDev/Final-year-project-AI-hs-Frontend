"use client";

import React, { useState, useEffect } from "react";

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

  // Get JWT token
  const getToken = () => {
    return localStorage.getItem("accessToken");
  };

  // Common API headers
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
  // Load resumes on component mount
  // --------------------------------

  useEffect(() => {
    fetchResumes();
  }, []);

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
        .cube-face {
          position: absolute;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #2b2b2b 0%, #0a0a0a 100%);
          border: 1px solid rgba(255,255,255,0.08);
          box-shadow: inset 0 0 20px rgba(0,0,0,0.8);
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(var(--rot, 25deg)); }
          50% { transform: translateY(-14px) rotate(calc(var(--rot, 25deg) + 8deg)); }
        }
        .animate-float-1 { animation: floatSlow 7s ease-in-out infinite; }
        .animate-float-2 { animation: floatSlow 9s ease-in-out infinite reverse; }
        .animate-float-3 { animation: floatSlow 8s ease-in-out 1s infinite; }
      `}</style>

      {/* Background Floating 3D Dark Cubes (Matching Reference Image) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-300/60 pb-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-neutral-950">
              My Resumes
            </h2>
            <p className="text-sm text-neutral-500 mt-1">
              Upload and manage your resumes in one place.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black text-white text-xs font-medium w-fit">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            {resumes.length} {resumes.length === 1 ? "Resume" : "Resumes"}
          </span>
        </div>

        {/* Alerts */}
        {error && (
          <div className="p-4 bg-red-50/90 border border-red-200 text-red-700 rounded-2xl text-sm flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="text-xs font-semibold underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {message && (
          <div className="p-4 bg-neutral-900 text-white rounded-2xl text-sm flex items-center justify-between shadow-lg">
            <span>{message}</span>
            <button
              onClick={() => setMessage("")}
              className="text-xs text-neutral-300 hover:text-white underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Upload New Resume Section */}
        <form
          onSubmit={handleUpload}
          className="bg-white/60 border border-neutral-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-base text-neutral-900">
              Upload New Resume
            </h3>
            <span className="text-xs text-neutral-400">
              PDF or DOCX • Max 5 MB
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <label className="flex-1 flex items-center justify-between px-4 py-3 rounded-xl bg-white/90 border border-neutral-300/80 hover:border-black transition cursor-pointer">
              <span className="text-sm text-neutral-600 truncate">
                {selectedFile ? selectedFile.name : "Choose a resume file..."}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-neutral-100 text-neutral-800 ml-3 shrink-0">
                Browse
              </span>
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={uploading}
              className="bg-black text-white px-7 py-3 rounded-full text-sm font-medium hover:bg-neutral-800 transition shadow-md disabled:opacity-50 shrink-0"
            >
              {uploading ? "Uploading..." : "Upload Resume"}
            </button>
          </div>
        </form>

        {/* Resume List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-neutral-900">
            Your Uploaded Resumes
          </h3>

          {loading ? (
            <div className="py-10 text-center text-neutral-500 text-sm">
              Loading resumes...
            </div>
          ) : resumes.length === 0 ? (
            <div className="py-10 text-center bg-white/40 border border-dashed border-neutral-300 rounded-2xl">
              <p className="text-neutral-500 text-sm">
                You have not uploaded any resumes yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume.resume_id}
                  className="bg-white/70 hover:bg-white/95 transition border border-white/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Minimalist File Badge */}
                    <div className="w-11 h-11 rounded-xl bg-neutral-950 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-md">
                      DOC
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-neutral-900 truncate">
                        {resume.file_name}
                      </h4>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Uploaded:{" "}
                        {resume.uploaded_at
                          ? new Date(resume.uploaded_at).toLocaleDateString()
                          : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleView(resume.resume_id)}
                      className="px-4 py-2 rounded-full text-xs font-medium bg-neutral-200/80 hover:bg-neutral-300 text-neutral-900 transition"
                    >
                      View Details
                    </button>

                    <label className="px-4 py-2 rounded-full text-xs font-medium bg-white border border-neutral-300 hover:border-black text-neutral-900 cursor-pointer transition">
                      {replacingId === resume.resume_id
                        ? "Replacing..."
                        : "Replace File"}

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

                    <button
                      type="button"
                      onClick={() => handleDelete(resume.resume_id)}
                      className="px-4 py-2 rounded-full text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Resume Details */}
        {selectedResume && (
          <div className="bg-neutral-950 text-white rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-neutral-800 pb-4">
              <h3 className="text-lg font-semibold tracking-tight">
                Resume Details
              </h3>

              <button
                onClick={() => setSelectedResume(null)}
                className="px-3.5 py-1.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-xs font-medium text-neutral-200 transition"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-neutral-400 text-xs block">
                  Resume ID
                </span>
                <span className="font-medium">
                  {selectedResume.resume_id}
                </span>
              </div>

              <div>
                <span className="text-neutral-400 text-xs block">
                  File Name
                </span>
                <span className="font-medium break-all">
                  {selectedResume.file_name}
                </span>
              </div>

              <div>
                <span className="text-neutral-400 text-xs block">
                  Uploaded At
                </span>
                <span className="font-medium">
                  {selectedResume.uploaded_at
                    ? new Date(selectedResume.uploaded_at).toLocaleString()
                    : "N/A"}
                </span>
              </div>

              <div>
                <span className="text-neutral-400 text-xs block">
                  Candidate
                </span>
                <span className="font-medium">
                  {selectedResume.full_name || "N/A"}
                </span>
              </div>

              <div>
                <span className="text-neutral-400 text-xs block">Email</span>
                <span className="font-medium">
                  {selectedResume.email || "N/A"}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={
                  selectedResume.file_path?.startsWith("http")
                    ? selectedResume.file_path
                    : `${API_BASE_URL}${selectedResume.file_path}`
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-neutral-200 transition"
              >
                Open Resume File
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Resumes;