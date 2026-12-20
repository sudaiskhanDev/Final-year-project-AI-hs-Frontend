
"use client";

import { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const RESUMES_API =
  `${API_BASE_URL}/api/dashboards/candidate/my-resumes/`;

const APPLY_API =
  `${API_BASE_URL}/api/workflows/apply-job/`;

const ApplyJobModal = ({ job, onClose, onSuccess }) => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [newFile, setNewFile] = useState(null);

  const [loadingResumes, setLoadingResumes] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [candidateId, setCandidateId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [authError, setAuthError] = useState("");

  // Read logged-in candidate information
  useEffect(() => {
    try {
      const storedUser = JSON.parse(
        localStorage.getItem("user") || "null"
      );

      const token = localStorage.getItem("accessToken");

      const id =
        storedUser?.candidate_id ??
        storedUser?.user?.candidate_id ??
        storedUser?.data?.user?.candidate_id;

      const role =
        storedUser?.role ??
        storedUser?.user?.role ??
        storedUser?.data?.user?.role;

      if (!token || !id || role !== "candidate") {
        setAuthError(
          "Please log in with your Candidate account to apply for this job."
        );
        setLoadingResumes(false);
        return;
      }

      setCandidateId(String(id));
      setAccessToken(token);
    } catch (err) {
      console.error("Authentication Error:", err);

      setAuthError("Unable to verify your login. Please log in again.");
      setLoadingResumes(false);
    }
  }, []);

  // Fetch candidate resumes
  useEffect(() => {
    if (!candidateId || !accessToken) return;

    const fetchResumes = async () => {
      try {
        setLoadingResumes(true);
        setError("");

        const response = await fetch(RESUMES_API, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok || result?.success === false) {
          throw new Error(
            result?.message || "Unable to fetch your resumes."
          );
        }

        const resumeData = Array.isArray(result?.data)
          ? result.data
          : [];

        setResumes(resumeData);

        if (resumeData.length > 0) {
          setSelectedResumeId(
            String(resumeData[0].resume_id)
          );
        }
      } catch (err) {
        console.error("Resume Fetch Error:", err);
        setError(err.message || "Unable to load resumes.");
      } finally {
        setLoadingResumes(false);
      }
    };

    fetchResumes();
  }, [candidateId, accessToken]);

  // Close on Escape
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  // Select existing resume
  const handleResumeSelect = (resumeId) => {
    setSelectedResumeId(String(resumeId));
    setNewFile(null);
    setError("");
  };

  // Select new CV
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setError("Only PDF and DOCX files are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setNewFile(file);
    setSelectedResumeId("");
    setError("");
  };

  // Submit job application
  const handleApply = async () => {
    if (!candidateId || !accessToken) {
      setError("Please log in as a candidate first.");
      return;
    }

    const jobId = job?.job_id ?? job?.id;

    if (!jobId) {
      setError("Invalid job reference.");
      return;
    }

    if (!selectedResumeId && !newFile) {
      setError("Please select an existing CV or upload a new one.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("candidate_id", candidateId);
      formData.append("job_id", String(jobId));

      if (newFile) {
        formData.append("file", newFile);
      } else {
        formData.append("resume_id", selectedResumeId);
      }

      const response = await fetch(APPLY_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: "include",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message || "Unable to submit your application."
        );
      }

      setSuccess("Your application has been submitted successfully!");

      if (onSuccess) {
        onSuccess(result?.data);
      }
    } catch (err) {
      console.error("Application Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-[#101A38] via-[#172B55] to-[#243B75] px-6 py-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">
                JobNest Application
              </p>

              <h2
                id="apply-modal-title"
                className="mt-2 text-2xl font-bold text-white"
              >
                Apply for Job
              </h2>

              <p className="mt-2 text-sm text-blue-100">
                {job?.job_title || job?.title || job?.name}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close application modal"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6">
          {authError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-800">
                {authError}
              </p>

              <a
                href="/Auth/Login"
                className="mt-3 inline-block text-sm font-bold text-blue-700 hover:underline"
              >
                Go to Login →
              </a>
            </div>
          )}

          {!authError && (
            <>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Select Your CV
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Choose one of your previously uploaded CVs.
                </p>
              </div>

              {loadingResumes ? (
                <div className="rounded-xl border border-slate-200 p-6 text-center">
                  <p className="text-sm text-slate-500">
                    Loading your resumes...
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {resumes.length > 0 ? (
                    resumes.map((resume) => (
                      <label
                        key={resume.resume_id}
                        className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                          selectedResumeId === String(resume.resume_id)
                            ? "border-blue-600 bg-blue-50"
                            : "border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="resume"
                          value={resume.resume_id}
                          checked={
                            selectedResumeId === String(resume.resume_id)
                          }
                          onChange={() =>
                            handleResumeSelect(resume.resume_id)
                          }
                          className="h-4 w-4 accent-blue-700"
                        />

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl">
                          📄
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="break-all text-sm font-semibold text-slate-800">
                            {resume.file_name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Uploaded:{" "}
                            {resume.uploaded_at
                              ? new Date(
                                  resume.uploaded_at
                                ).toLocaleDateString()
                              : "Available"}
                          </p>
                        </div>

                        {selectedResumeId === String(resume.resume_id) && (
                          <span className="text-xs font-bold text-blue-700">
                            Selected
                          </span>
                        )}
                      </label>
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                      <p className="text-sm font-semibold text-slate-700">
                        No saved CV found
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Upload a new CV below to continue.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-semibold uppercase text-slate-400">
                  OR
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Upload New CV */}
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Upload a New CV
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  PDF or DOCX format, maximum 5 MB.
                </p>

                <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-7 text-center hover:border-blue-400 hover:bg-blue-50">
                  <span className="text-3xl">📤</span>

                  <span className="mt-3 text-sm font-semibold text-slate-700">
                    {newFile
                      ? newFile.name
                      : "Click to upload your CV"}
                  </span>

                  <span className="mt-1 text-xs text-slate-400">
                    PDF / DOCX
                  </span>

                  <input
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>

                {newFile && (
                  <button
                    type="button"
                    onClick={() => setNewFile(null)}
                    className="mt-2 text-xs font-semibold text-red-600 hover:underline"
                  >
                    Remove selected file
                  </button>
                )}
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <p className="text-sm text-red-700">
                    {error}
                  </p>
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-sm font-semibold text-emerald-700">
                    ✓ {success}
                  </p>
                </div>
              )}

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                {success ? (
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Done
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApply}
                    disabled={
                      submitting ||
                      loadingResumes ||
                      !!authError
                    }
                    className="rounded-xl bg-[#1E3A8A] px-7 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? "Submitting..."
                      : "Submit Application"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyJobModal;
