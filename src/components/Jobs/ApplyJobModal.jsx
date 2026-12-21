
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


  // ============================================================
  // READ LOGGED-IN CANDIDATE INFORMATION
  // ============================================================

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

      setAuthError(
        "Unable to verify your login. Please log in again."
      );

      setLoadingResumes(false);
    }
  }, []);


  // ============================================================
  // FETCH CANDIDATE RESUMES
  // ============================================================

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


  // ============================================================
  // CLOSE ON ESCAPE
  // ============================================================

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


  // ============================================================
  // SELECT EXISTING RESUME
  // ============================================================

  const handleResumeSelect = (resumeId) => {
    setSelectedResumeId(String(resumeId));
    setNewFile(null);
    setError("");
  };


  // ============================================================
  // SELECT NEW CV
  // ============================================================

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


  // ============================================================
  // SUBMIT JOB APPLICATION
  // ============================================================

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
      setError(
        "Please select an existing CV or upload a new one."
      );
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

      setSuccess(
        "Your application has been submitted successfully!"
      );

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


  // ============================================================
  // MODAL UI
  // ============================================================

  return (

    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#1A1817]/50 p-4 backdrop-blur-md"
      onClick={onClose}
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[30px] border border-white/70 bg-[#F7F7F5] shadow-[0_30px_90px_rgba(0,0,0,0.20)]"
        onClick={(event) => event.stopPropagation()}
      >

        {/* ==================================================
            MODAL HEADER
        ================================================== */}

        <div className="relative overflow-hidden bg-gradient-to-br from-[#281E1C] via-[#342723] to-[#493831] px-6 py-7 sm:px-8">

          {/* Decorative elements */}
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-white/10" />

          <div className="absolute -right-5 -top-10 h-40 w-40 rounded-full border border-white/10" />

          <div className="relative z-10 flex items-start justify-between gap-4">

            <div>

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D5C5B9]">
                JobNest Application
              </p>

              <h2
                id="apply-modal-title"
                className="mt-3 text-2xl font-semibold tracking-tight text-[#FAF8F5] sm:text-3xl"
              >
                Apply for Job
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-[#D1C3B9]">
                {job?.job_title || job?.title || job?.name}
              </p>

            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close application modal"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              ✕
            </button>

          </div>

        </div>


        {/* ==================================================
            MODAL CONTENT
        ================================================== */}

        <div className="space-y-7 p-6 sm:p-8">


          {/* AUTHENTICATION ERROR */}
          {authError && (

            <div className="rounded-[20px] border border-[#E8D9CE] bg-[#F5ECE5] p-5">

              <p className="text-sm leading-6 text-[#78513F]">
                {authError}
              </p>

              <a
                href="/Auth/Login"
                className="mt-3 inline-block text-sm font-semibold text-[#281E1C] underline underline-offset-4 hover:text-[#6B5145]"
              >
                Go to Login →
              </a>

            </div>

          )}


          {!authError && (

            <>

              {/* ==================================================
                  EXISTING RESUMES
              ================================================== */}

              <section>

                <div className="mb-5">

                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A8C83]">
                    Your Documents
                  </p>

                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#281E1C]">
                    Select Your CV
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#888079]">
                    Choose one of your previously uploaded CVs.
                  </p>

                </div>


                {/* LOADING STATE */}
                {loadingResumes ? (

                  <div className="rounded-[20px] border border-white bg-white/65 p-8 text-center">

                    <p className="text-sm text-[#888079]">
                      Loading your resumes...
                    </p>

                  </div>

                ) : (

                  <div className="space-y-3">

                    {/* RESUME LIST */}
                    {resumes.length > 0 ? (

                      resumes.map((resume) => (

                        <label
                          key={resume.resume_id}
                          className={`flex cursor-pointer items-center gap-4 rounded-[20px] border p-4 transition duration-200 ${
                            selectedResumeId === String(resume.resume_id)
                              ? "border-[#84746A] bg-[#EEE9E3] shadow-[0_6px_20px_rgba(40,30,28,0.05)]"
                              : "border-white bg-white/65 hover:border-[#C9BEB4] hover:bg-white"
                          }`}
                        >

                          {/* RADIO INPUT */}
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
                            className="h-4 w-4 accent-[#281E1C]"
                          />


                          {/* FILE ICON */}
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#EAE5DF] text-xl">
                            📄
                          </div>


                          {/* RESUME INFORMATION */}
                          <div className="min-w-0 flex-1">

                            <p className="break-all text-sm font-semibold text-[#281E1C]">
                              {resume.file_name}
                            </p>

                            <p className="mt-1 text-xs text-[#958D86]">
                              Uploaded:{" "}
                              {resume.uploaded_at
                                ? new Date(
                                    resume.uploaded_at
                                  ).toLocaleDateString()
                                : "Available"}
                            </p>

                          </div>


                          {/* SELECTED INDICATOR */}
                          {selectedResumeId === String(resume.resume_id) && (

                            <span className="shrink-0 rounded-full bg-[#281E1C] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                              Selected
                            </span>

                          )}

                        </label>

                      ))

                    ) : (

                      /* EMPTY STATE */
                      <div className="rounded-[20px] border border-dashed border-[#D6CEC6] bg-white/50 p-6 text-center">

                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAE5DF] text-xl">
                          📄
                        </div>

                        <p className="mt-3 text-sm font-semibold text-[#281E1C]">
                          No saved CV found
                        </p>

                        <p className="mt-2 text-xs leading-5 text-[#958D86]">
                          Upload a new CV below to continue.
                        </p>

                      </div>

                    )}

                  </div>

                )}

              </section>


              {/* ==================================================
                  DIVIDER
              ================================================== */}

              <div className="flex items-center gap-4">

                <div className="h-px flex-1 bg-[#E3DDD7]" />

                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A69B91]">
                  OR
                </span>

                <div className="h-px flex-1 bg-[#E3DDD7]" />

              </div>


              {/* ==================================================
                  UPLOAD NEW CV
              ================================================== */}

              <section>

                <div className="mb-4">

                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A8C83]">
                    New Document
                  </p>

                  <h3 className="mt-2 text-lg font-semibold text-[#281E1C]">
                    Upload a New CV
                  </h3>

                  <p className="mt-1 text-sm text-[#888079]">
                    PDF or DOCX format, maximum 5 MB.
                  </p>

                </div>


                {/* FILE UPLOAD AREA */}
                <label className="group flex cursor-pointer flex-col items-center justify-center rounded-[22px] border-2 border-dashed border-[#D6CEC6] bg-white/50 px-5 py-8 text-center transition hover:border-[#9B887A] hover:bg-white/80">

                  <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#EAE5DF] text-2xl transition group-hover:scale-105">
                    📤
                  </span>

                  <span className="mt-4 max-w-full break-all text-sm font-semibold text-[#40332D]">
                    {newFile
                      ? newFile.name
                      : "Click to upload your CV"}
                  </span>

                  <span className="mt-2 text-xs text-[#A09790]">
                    PDF / DOCX · Maximum 5 MB
                  </span>

                  <input
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                </label>


                {/* REMOVE SELECTED FILE */}
                {newFile && (

                  <button
                    type="button"
                    onClick={() => setNewFile(null)}
                    className="mt-3 text-xs font-semibold text-[#8A4138] underline underline-offset-4 hover:text-[#672B25]"
                  >
                    Remove selected file
                  </button>

                )}

              </section>


              {/* ==================================================
                  ERROR MESSAGE
              ================================================== */}

              {error && (

                <div className="rounded-[18px] border border-[#E8D5D1] bg-[#F7ECE9] p-4">

                  <p className="text-sm leading-6 text-[#873F35]">
                    {error}
                  </p>

                </div>

              )}


              {/* ==================================================
                  SUCCESS MESSAGE
              ================================================== */}

              {success && (

                <div className="rounded-[18px] border border-[#D5E2D5] bg-[#EDF3EC] p-4">

                  <p className="text-sm font-semibold leading-6 text-[#466448]">
                    ✓ {success}
                  </p>

                </div>

              )}


              {/* ==================================================
                  ACTION BUTTONS
              ================================================== */}

              <div className="flex flex-col-reverse gap-3 border-t border-[#E7E1DB] pt-6 sm:flex-row sm:justify-end">

                {/* CANCEL BUTTON */}
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#DAD3CC] bg-white/70 px-7 py-3.5 text-sm font-medium text-[#514740] transition hover:bg-[#EBE7E1]"
                >
                  Cancel
                </button>


                {/* SUBMIT / DONE BUTTON */}
                {success ? (

                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full bg-[#466448] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#38523A]"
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
                    className="rounded-full bg-[#281E1C] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(40,30,28,0.14)] transition hover:-translate-y-0.5 hover:bg-[#40312D] disabled:cursor-not-allowed disabled:opacity-50"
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
