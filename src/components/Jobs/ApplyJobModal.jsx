
// "use client";

// import { useEffect, useState } from "react";

// const API_BASE_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
// ).replace(/\/$/, "");

// const RESUMES_API = `${API_BASE_URL}/api/dashboards/candidate/my-resumes/`;
// const APPLY_API = `${API_BASE_URL}/api/workflows/apply-job/`;

// const ApplyJobModal = ({ job, onClose, onSuccess }) => {
//   const [resumes, setResumes] = useState([]);
//   const [selectedResumeId, setSelectedResumeId] = useState("");
//   const [newFile, setNewFile] = useState(null);

//   const [loadingResumes, setLoadingResumes] = useState(true);
//   const [submitting, setSubmitting] = useState(false);

//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const [candidateId, setCandidateId] = useState("");
//   const [accessToken, setAccessToken] = useState("");
//   const [authError, setAuthError] = useState("");

//   // Automatic evaluation result
//   const [evaluationResult, setEvaluationResult] = useState(null);
//   const [applicationStatus, setApplicationStatus] = useState("");

//   // ============================================================
//   // READ LOGGED-IN CANDIDATE INFORMATION
//   // ============================================================

//   useEffect(() => {
//     try {
//       const storedUser = JSON.parse(localStorage.getItem("user") || "null");
//       const token = localStorage.getItem("accessToken");

//       const id =
//         storedUser?.candidate_id ??
//         storedUser?.user?.candidate_id ??
//         storedUser?.data?.user?.candidate_id;

//       const role =
//         storedUser?.role ??
//         storedUser?.user?.role ??
//         storedUser?.data?.user?.role;

//       if (!token || !id || role !== "candidate") {
//         setAuthError(
//           "Please log in with your Candidate account to apply for this job."
//         );
//         setLoadingResumes(false);
//         return;
//       }

//       setCandidateId(String(id));
//       setAccessToken(token);
//     } catch (err) {
//       console.error("Authentication Error:", err);
//       setAuthError("Unable to verify your login. Please log in again.");
//       setLoadingResumes(false);
//     }
//   }, []);

//   // ============================================================
//   // FETCH CANDIDATE RESUMES
//   // ============================================================

//   useEffect(() => {
//     if (!candidateId || !accessToken) return;

//     const fetchResumes = async () => {
//       try {
//         setLoadingResumes(true);
//         setError("");

//         const response = await fetch(RESUMES_API, {
//           method: "GET",
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//           credentials: "include",
//         });

//         const result = await response.json();

//         if (!response.ok || result?.success === false) {
//           throw new Error(
//             result?.message || "Unable to fetch your resumes."
//           );
//         }

//         const resumeData = Array.isArray(result?.data)
//           ? result.data
//           : [];

//         setResumes(resumeData);

//         if (resumeData.length > 0) {
//           setSelectedResumeId(String(resumeData[0].resume_id));
//         }
//       } catch (err) {
//         console.error("Resume Fetch Error:", err);
//         setError(err.message || "Unable to load resumes.");
//       } finally {
//         setLoadingResumes(false);
//       }
//     };

//     fetchResumes();
//   }, [candidateId, accessToken]);

//   // ============================================================
//   // CLOSE ON ESCAPE
//   // ============================================================

//   useEffect(() => {
//     const handleEscape = (event) => {
//       if (!submitting && event.key === "Escape") {
//         onClose();
//       }
//     };

//     document.addEventListener("keydown", handleEscape);

//     return () => document.removeEventListener("keydown", handleEscape);
//   }, [onClose, submitting]);

//   // ============================================================
//   // SELECT EXISTING RESUME
//   // ============================================================

//   const handleResumeSelect = (resumeId) => {
//     setSelectedResumeId(String(resumeId));
//     setNewFile(null);
//     setError("");
//   };

//   // ============================================================
//   // SELECT NEW CV
//   // ============================================================

//   const handleFileChange = (event) => {
//     const file = event.target.files?.[0];

//     if (!file) return;

//     const extension = file.name.split(".").pop().toLowerCase();

//     if (!["pdf", "docx"].includes(extension)) {
//       setError("Only PDF and DOCX files are allowed.");
//       event.target.value = "";
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       setError("File size must not exceed 5 MB.");
//       event.target.value = "";
//       return;
//     }

//     setNewFile(file);
//     setSelectedResumeId("");
//     setError("");
//   };

//   // ============================================================
//   // SUBMIT JOB APPLICATION + AUTOMATIC CV EVALUATION
//   // ============================================================

//   const handleApply = async () => {
//     if (!candidateId || !accessToken) {
//       setError("Please log in as a candidate first.");
//       return;
//     }

//     const jobId = job?.job_id ?? job?.id;

//     if (!jobId) {
//       setError("Invalid job reference.");
//       return;
//     }

//     if (!selectedResumeId && !newFile) {
//       setError("Please select an existing CV or upload a new one.");
//       return;
//     }

//     try {
//       setSubmitting(true);
//       setError("");
//       setSuccess("");
//       setEvaluationResult(null);
//       setApplicationStatus("");

//       const formData = new FormData();

//       formData.append("candidate_id", candidateId);
//       formData.append("job_id", String(jobId));

//       if (newFile) {
//         formData.append("file", newFile);
//       } else {
//         formData.append("resume_id", selectedResumeId);
//       }

//       const response = await fetch(APPLY_API, {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${accessToken}`,
//         },
//         credentials: "include",
//         body: formData,
//       });

//       const result = await response.json();

//       if (!response.ok || result?.success === false) {
//         throw new Error(
//           result?.message || "Unable to submit your application."
//         );
//       }

//       // ------------------------------------------
//       // RECEIVE APPLICATION + EVALUATION RESULT
//       // ------------------------------------------

//       const data = result?.data || {};
//       const evaluation = data?.evaluation || null;

//       const finalStatus =
//         data?.application_status ||
//         (evaluation?.verdict === "shortlist"
//           ? "shortlisted"
//           : evaluation?.verdict === "reject"
//             ? "rejected"
//             : "applied");

//       setApplicationStatus(finalStatus);
//       setEvaluationResult(evaluation);

//       // ------------------------------------------
//       // SUCCESS MESSAGE BASED ON FINAL STATUS
//       // ------------------------------------------

//       if (finalStatus === "shortlisted") {
//         setSuccess(
//           "Application submitted successfully! Your CV meets the job's matching threshold. You have been shortlisted."
//         );
//       } else if (finalStatus === "rejected") {
//         setSuccess(
//           "Application submitted successfully. Your CV did not meet the minimum matching threshold."
//         );
//       } else {
//         setSuccess(
//           "Application submitted successfully. Evaluation status is pending."
//         );
//       }

//       // Notify parent component
//       if (onSuccess) {
//         onSuccess(data);
//       }
//     } catch (err) {
//       console.error("Application / Evaluation Error:", err);

//       setError(err.message || "Something went wrong.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // ============================================================
//   // STATUS DISPLAY HELPERS
//   // ============================================================

//   const getStatusStyle = () => {
//     if (applicationStatus === "shortlisted") {
//       return "border-[#D1FAE5] bg-[#ECFDF5] text-[#15803D]";
//     }

//     if (applicationStatus === "rejected") {
//       return "border-[#FEE2E2] bg-[#FEF2F2] text-[#DC2626]";
//     }

//     return "border-[#E5E7EB] bg-[#F7F7F8] text-[#6B7280]";
//   };

//   const formatScore = (value) => {
//     if (value === undefined || value === null) {
//       return "N/A";
//     }

//     const score = Number(value);

//     return Number.isFinite(score) ? `${score.toFixed(2)}%` : "N/A";
//   };

//   // ============================================================
//   // RENDER
//   // ============================================================

//   return (
//     <div
//       className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0D0D0D]/55 p-4 backdrop-blur-md"
//       onClick={() => !submitting && onClose()}
//     >
//       <div
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="apply-modal-title"
//         className="
//           relative max-h-[90vh] w-full max-w-xl overflow-y-auto
//           rounded-[24px] bg-white shadow-[0_30px_90px_rgba(0,0,0,0.25)]
//         "
//         onClick={(event) => event.stopPropagation()}
//       >
//         {/* ==================================================
//             MODAL HEADER
//         ================================================== */}

//         <div className="relative overflow-hidden px-6 pb-7 pt-8 sm:px-8 sm:pb-8 sm:pt-9">
//           <div
//             aria-hidden="true"
//             className="
//               pointer-events-none absolute inset-x-0 top-0 h-[220px]
//               bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.09),transparent_65%)]
//             "
//           />

//           <div className="relative flex items-start justify-between gap-4">
//             <div className="min-w-0">
//               <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
//                 <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
//                 JobNest Application
//               </span>

//               <h2
//                 id="apply-modal-title"
//                 className="mt-4 text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-[#121212] sm:text-[30px]"
//               >
//                 Apply for Job
//               </h2>

//               <p className="mt-2 max-w-sm truncate text-[13px] font-medium text-[#6B7280]">
//                 {job?.job_title || job?.title || job?.name}
//               </p>
//             </div>

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={submitting}
//               aria-label="Close application modal"
//               className="
//                 flex h-9 w-9 shrink-0 items-center justify-center rounded-full
//                 border border-[#E5E7EB] bg-white text-[#121212] shadow-sm
//                 transition-all duration-200 hover:bg-[#F7F7F8]
//                 disabled:cursor-not-allowed disabled:opacity-50
//               "
//             >
//               <svg
//                 className="h-4 w-4"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path d="m6 6 12 12M18 6 6 18" />
//               </svg>
//             </button>
//           </div>
//         </div>

//         {/* ==================================================
//             MODAL CONTENT
//         ================================================== */}

//         <div className="space-y-6 px-6 pb-8 sm:px-8 sm:pb-9">
//           {/* AUTHENTICATION ERROR */}

//           {authError && (
//             <div className="rounded-[18px] border border-[#FEE2E2] bg-[#FEF2F2] p-5">
//               <div className="flex items-start gap-3">
//                 <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-[11px] font-bold text-white">
//                   !
//                 </span>

//                 <div className="min-w-0 flex-1">
//                   <p className="text-[13px] font-medium leading-6 text-[#DC2626]">
//                     {authError}
//                   </p>

//                   <a
//                     href="/Auth/Login"
//                     className="
//                       mt-3 inline-flex items-center gap-1.5 rounded-full
//                       bg-[#0D0D0D] px-4 py-2 text-[12px] font-semibold
//                       text-white shadow-[0_6px_16px_rgba(0,0,0,0.15)]
//                       transition-all duration-200 hover:bg-[#222]
//                     "
//                   >
//                     Go to Login <span aria-hidden="true">→</span>
//                   </a>
//                 </div>
//               </div>
//             </div>
//           )}

//           {!authError && (
//             <>
//               {/* ==================================================
//                   EXISTING RESUMES
//               ================================================== */}

//               {!success && (
//                 <>
//                   <section>
//                     <div className="mb-4">
//                       <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
//                         Your Documents
//                       </p>

//                       <h3 className="mt-1.5 text-[17px] font-bold tracking-[-0.01em] text-[#121212]">
//                         Select Your CV
//                       </h3>

//                       <p className="mt-1.5 text-[13px] text-[#6B7280]">
//                         Choose one of your previously uploaded CVs.
//                       </p>
//                     </div>

//                     {loadingResumes ? (
//                       <div className="space-y-2.5">
//                         {Array.from({ length: 2 }).map((_, i) => (
//                           <div
//                             key={i}
//                             className="flex items-center gap-4 rounded-[18px] bg-[#F7F7F8] p-4"
//                           >
//                             <div className="h-4 w-4 animate-pulse rounded-full bg-[#E5E7EB]" />
//                             <div className="h-10 w-10 animate-pulse rounded-full bg-[#E5E7EB]" />
//                             <div className="flex-1 space-y-2">
//                               <div className="h-3 w-2/3 animate-pulse rounded bg-[#E5E7EB]" />
//                               <div className="h-2.5 w-1/3 animate-pulse rounded bg-[#E5E7EB]" />
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     ) : (
//                       <div className="space-y-2.5">
//                         {resumes.length > 0 ? (
//                           resumes.map((resume) => {
//                             const isSelected =
//                               selectedResumeId === String(resume.resume_id);

//                             return (
//                               <label
//                                 key={resume.resume_id}
//                                 className={`
//                                   flex cursor-pointer items-center gap-3.5
//                                   rounded-[18px] border p-4 transition-all duration-200
//                                   ${
//                                     isSelected
//                                       ? "border-[#C83214] bg-[#FEF2F2] shadow-[0_6px_20px_rgba(200,50,20,0.08)]"
//                                       : "border-transparent bg-[#F7F7F8] hover:bg-[#F3F4F6]"
//                                   }
//                                 `}
//                               >
//                                 <input
//                                   type="radio"
//                                   name="resume"
//                                   value={resume.resume_id}
//                                   checked={isSelected}
//                                   onChange={() =>
//                                     handleResumeSelect(resume.resume_id)
//                                   }
//                                   className="sr-only"
//                                 />

//                                 <span
//                                   className={`
//                                     flex h-4 w-4 shrink-0 items-center justify-center
//                                     rounded-full border-2 transition-all duration-150
//                                     ${
//                                       isSelected
//                                         ? "border-[#C83214] bg-[#C83214]"
//                                         : "border-[#D1D5DB] bg-white"
//                                     }
//                                   `}
//                                 >
//                                   {isSelected && (
//                                     <span className="h-1.5 w-1.5 rounded-full bg-white" />
//                                   )}
//                                 </span>

//                                 <div
//                                   className={`
//                                     flex h-10 w-10 shrink-0 items-center justify-center
//                                     rounded-full transition-colors duration-200
//                                     ${
//                                       isSelected
//                                         ? "bg-[#C83214] text-white"
//                                         : "bg-white text-[#121212]"
//                                     }
//                                   `}
//                                 >
//                                   <svg
//                                     className="h-4 w-4"
//                                     viewBox="0 0 24 24"
//                                     fill="none"
//                                     stroke="currentColor"
//                                     strokeWidth="1.8"
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                   >
//                                     <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
//                                     <polyline points="14 2 14 8 20 8" />
//                                     <line x1="16" y1="13" x2="8" y2="13" />
//                                     <line x1="16" y1="17" x2="8" y2="17" />
//                                   </svg>
//                                 </div>

//                                 <div className="min-w-0 flex-1">
//                                   <p className="break-all text-[13px] font-semibold text-[#121212]">
//                                     {resume.file_name}
//                                   </p>

//                                   <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
//                                     Uploaded:{" "}
//                                     {resume.uploaded_at
//                                       ? new Date(
//                                           resume.uploaded_at
//                                         ).toLocaleDateString()
//                                       : "Available"}
//                                   </p>
//                                 </div>

//                                 {isSelected && (
//                                   <span className="shrink-0 rounded-full bg-[#C83214] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
//                                     Selected
//                                   </span>
//                                 )}
//                               </label>
//                             );
//                           })
//                         ) : (
//                           <div className="rounded-[18px] border-2 border-dashed border-[#E5E7EB] bg-[#F7F7F8] p-6 text-center">
//                             <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#9CA3AF] shadow-sm">
//                               <svg
//                                 className="h-5 w-5"
//                                 viewBox="0 0 24 24"
//                                 fill="none"
//                                 stroke="currentColor"
//                                 strokeWidth="1.8"
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                               >
//                                 <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
//                                 <polyline points="14 2 14 8 20 8" />
//                               </svg>
//                             </div>

//                             <p className="mt-3 text-[13px] font-semibold text-[#121212]">
//                               No saved CV found
//                             </p>

//                             <p className="mt-1 text-[12px] leading-5 text-[#6B7280]">
//                               Upload a new CV below to continue.
//                             </p>
//                           </div>
//                         )}
//                       </div>
//                     )}
//                   </section>

//                   {/* DIVIDER */}

//                   <div className="flex items-center gap-3">
//                     <div className="h-px flex-1 bg-[#F3F4F6]" />
//                     <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
//                       Or
//                     </span>
//                     <div className="h-px flex-1 bg-[#F3F4F6]" />
//                   </div>

//                   {/* ==================================================
//                       UPLOAD NEW CV
//                   ================================================== */}

//                   <section>
//                     <div className="mb-4">
//                       <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
//                         New Document
//                       </p>

//                       <h3 className="mt-1.5 text-[17px] font-bold tracking-[-0.01em] text-[#121212]">
//                         Upload a New CV
//                       </h3>

//                       <p className="mt-1.5 text-[13px] text-[#6B7280]">
//                         PDF or DOCX format, maximum 5 MB.
//                       </p>
//                     </div>

//                     <label
//                       className={`
//                         group flex cursor-pointer flex-col items-center justify-center
//                         rounded-[20px] border-2 border-dashed px-5 py-7 text-center
//                         transition-all duration-200
//                         ${
//                           newFile
//                             ? "border-[#C83214] bg-[#FEF2F2]"
//                             : "border-[#E5E7EB] bg-[#F7F7F8] hover:border-[#C83214] hover:bg-white"
//                         }
//                       `}
//                     >
//                       <span
//                         className={`
//                           flex h-14 w-14 items-center justify-center rounded-full
//                           transition-all duration-200 group-hover:scale-105
//                           ${
//                             newFile
//                               ? "bg-[#C83214] text-white"
//                               : "bg-white text-[#121212] shadow-sm"
//                           }
//                         `}
//                       >
//                         {newFile ? (
//                           <svg
//                             className="h-6 w-6"
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                           >
//                             <polyline points="20 6 9 17 4 12" />
//                           </svg>
//                         ) : (
//                           <svg
//                             className="h-6 w-6"
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="1.8"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                           >
//                             <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
//                             <polyline points="17 8 12 3 7 8" />
//                             <line x1="12" y1="3" x2="12" y2="15" />
//                           </svg>
//                         )}
//                       </span>

//                       <span className="mt-4 max-w-full break-all text-[13px] font-semibold text-[#121212]">
//                         {newFile ? newFile.name : "Click to upload your CV"}
//                       </span>

//                       <span className="mt-1.5 text-[11px] font-medium text-[#9CA3AF]">
//                         PDF / DOCX · Maximum 5 MB
//                       </span>

//                       <input
//                         type="file"
//                         accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
//                         className="hidden"
//                         onChange={handleFileChange}
//                       />
//                     </label>

//                     {newFile && (
//                       <button
//                         type="button"
//                         onClick={() => setNewFile(null)}
//                         className="
//                           mt-3 inline-flex items-center gap-1.5 text-[12px]
//                           font-semibold text-[#DC2626] transition hover:text-[#B91C1C]
//                         "
//                       >
//                         <svg
//                           className="h-3.5 w-3.5"
//                           viewBox="0 0 24 24"
//                           fill="none"
//                           stroke="currentColor"
//                           strokeWidth="2"
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                         >
//                           <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
//                         </svg>
//                         Remove selected file
//                       </button>
//                     )}
//                   </section>
//                 </>
//               )}

//               {/* ==================================================
//                   SUBMITTING / EVALUATING MESSAGE
//               ================================================== */}

//               {submitting && (
//                 <div className="rounded-[18px] border border-[#E5E7EB] bg-[#F7F7F8] p-5">
//                   <div className="flex items-center gap-3">
//                     <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#C83214]/20 border-t-[#C83214]" />

//                     <div>
//                       <p className="text-[13px] font-semibold text-[#121212]">
//                         Processing Your Application
//                       </p>

//                       <p className="mt-1 text-[11px] leading-5 text-[#6B7280]">
//                         Your CV is being evaluated against the job requirements.
//                         Please do not close this window.
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               {/* ==================================================
//                   ERROR MESSAGE
//               ================================================== */}

//               {error && (
//                 <div
//                   role="alert"
//                   className="
//                     flex items-start gap-3 rounded-[16px] border
//                     border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3
//                   "
//                 >
//                   <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-[11px] font-bold text-white">
//                     !
//                   </span>

//                   <p className="pt-0.5 text-[12px] font-medium leading-5 text-[#DC2626]">
//                     {error}
//                   </p>
//                 </div>
//               )}

//               {/* ==================================================
//                   SUCCESS MESSAGE
//               ================================================== */}

//               {success && (
//                 <div
//                   role="status"
//                   className="
//                     flex items-start gap-3 rounded-[16px] border
//                     border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3
//                   "
//                 >
//                   <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-[11px] font-bold text-white">
//                     ✓
//                   </span>

//                   <p className="pt-0.5 text-[12px] font-medium leading-5 text-[#15803D]">
//                     {success}
//                   </p>
//                 </div>
//               )}

//               {/* ==================================================
//                   AUTOMATIC CV EVALUATION RESULT
//               ================================================== */}

//               {evaluationResult && (
//                 <section className="overflow-hidden rounded-[20px] border border-[#E5E7EB] bg-white">
//                   <div className="border-b border-[#F3F4F6] px-5 py-4">
//                     <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
//                       AI Recruitment Analysis
//                     </p>

//                     <h3 className="mt-1 text-[16px] font-bold text-[#121212]">
//                       CV Evaluation Result
//                     </h3>
//                   </div>

//                   <div className="space-y-4 p-5">
//                     {/* FINAL SCORE */}

//                     <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                       <div>
//                         <p className="text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF]">
//                           Final Matching Score
//                         </p>

//                         <p className="mt-1 text-[32px] font-bold tracking-tight text-[#121212]">
//                           {formatScore(evaluationResult.total_score)}
//                         </p>

//                         <p className="mt-1 text-[11px] text-[#6B7280]">
//                           Minimum required:{" "}
//                           <span className="font-semibold text-[#121212]">
//                             {formatScore(evaluationResult.minimum_score)}
//                           </span>
//                         </p>
//                       </div>

//                       <div
//                         className={`inline-flex w-fit items-center rounded-full border px-4 py-2 text-[11px] font-bold uppercase tracking-wider ${getStatusStyle()}`}
//                       >
//                         {applicationStatus}
//                       </div>
//                     </div>

//                     {/* COMPONENT SCORES */}

//                     <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
//                       <div className="rounded-[14px] bg-[#F7F7F8] p-3">
//                         <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
//                           Skills
//                         </p>

//                         <p className="mt-1 text-[18px] font-bold text-[#121212]">
//                           {formatScore(evaluationResult.skills_score)}
//                         </p>
//                       </div>

//                       <div className="rounded-[14px] bg-[#F7F7F8] p-3">
//                         <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
//                           Experience
//                         </p>

//                         <p className="mt-1 text-[18px] font-bold text-[#121212]">
//                           {formatScore(evaluationResult.experience_score)}
//                         </p>
//                       </div>

//                       <div className="rounded-[14px] bg-[#F7F7F8] p-3">
//                         <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
//                           Qualifications
//                         </p>

//                         <p className="mt-1 text-[18px] font-bold text-[#121212]">
//                           {formatScore(evaluationResult.qualification_score)}
//                         </p>
//                       </div>
//                     </div>

//                     {/* EVALUATION MESSAGE */}

//                     <p className="text-[11px] leading-5 text-[#6B7280]">
//                       {applicationStatus === "shortlisted"
//                         ? "Your matching score meets the job's minimum threshold. Your application has been shortlisted for HR review."
//                         : applicationStatus === "rejected"
//                           ? "Your matching score is below the job's minimum threshold."
//                           : "Your application has been submitted. Its evaluation status is not yet finalized."}
//                     </p>
//                   </div>
//                 </section>
//               )}

//               {/* ==================================================
//                   ACTION BUTTONS
//               ================================================== */}

//               <div className="flex flex-col-reverse gap-3 border-t border-[#F3F4F6] pt-6 sm:flex-row sm:justify-end">
//                 <button
//                   type="button"
//                   onClick={onClose}
//                   disabled={submitting}
//                   className="
//                     inline-flex items-center justify-center gap-2
//                     rounded-full border border-[#E5E7EB] bg-white
//                     px-7 py-3 text-[13px] font-medium text-[#121212]
//                     shadow-sm transition-all duration-200
//                     hover:bg-[#F7F7F8] disabled:cursor-not-allowed
//                     disabled:opacity-50
//                   "
//                 >
//                   {success ? "Close" : "Cancel"}
//                 </button>

//                 {!success && (
//                   <button
//                     type="button"
//                     onClick={handleApply}
//                     disabled={submitting || loadingResumes || !!authError}
//                     className="
//                       inline-flex items-center justify-center gap-2
//                       rounded-full bg-[#0D0D0D] px-7 py-3 text-[13px]
//                       font-semibold text-white
//                       shadow-[0_8px_20px_rgba(0,0,0,0.15)]
//                       transition-all duration-200 hover:bg-[#222]
//                       hover:-translate-y-0.5
//                       focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
//                       focus:ring-offset-2
//                       disabled:cursor-not-allowed disabled:opacity-60
//                       disabled:hover:translate-y-0
//                     "
//                   >
//                     {submitting ? (
//                       <>
//                         <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
//                         Evaluating CV...
//                       </>
//                     ) : (
//                       <>
//                         Submit Application
//                         <span aria-hidden="true">→</span>
//                       </>
//                     )}
//                   </button>
//                 )}
//               </div>
//             </>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ApplyJobModal;

"use client";

import { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const RESUMES_API = `${API_BASE_URL}/api/dashboards/candidate/my-resumes/`;
const APPLY_API = `${API_BASE_URL}/api/workflows/apply-job/`;

// ============================================================
// EXTRACT BACKEND ERROR MESSAGE
// ============================================================

const getApiErrorMessage = (payload) => {
  const preferredMessages = [
    payload?.message,
    payload?.error,
    payload?.detail,
    payload?.errors?.message,
    payload?.errors?.detail,
    payload?.non_field_errors,
    payload?.errors?.non_field_errors,
  ];

  for (const value of preferredMessages) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }

    if (Array.isArray(value) && value.length > 0) {
      const message = value.find(
        (item) => typeof item === "string" && item.trim()
      );

      if (message) return message.trim();
    }
  }

  // Handle Django REST Framework field-level errors.
  if (payload && typeof payload === "object") {
    for (const [key, value] of Object.entries(payload)) {
      if (["success", "status", "code", "data"].includes(key)) {
        continue;
      }

      if (typeof value === "string" && value.trim()) {
        return value.trim();
      }

      if (Array.isArray(value)) {
        const message = value.find(
          (item) => typeof item === "string" && item.trim()
        );

        if (message) return message.trim();
      }

      if (value && typeof value === "object") {
        const nestedMessage = getApiErrorMessage(value);

        if (nestedMessage) return nestedMessage;
      }
    }
  }

  return "";
};

// ============================================================
// SAFELY PARSE API RESPONSE
// ============================================================

const parseApiResponse = async (response) => {
  const responseText = await response.text();

  if (!responseText) return {};

  try {
    return JSON.parse(responseText);
  } catch {
    return {
      message: responseText,
    };
  }
};

// ============================================================
// APPLY JOB MODAL
// ============================================================

const ApplyJobModal = ({
  job,
  onClose,
  onSubmissionStarted,
  onSuccess,
  onError,
}) => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [newFile, setNewFile] = useState(null);

  const [loadingResumes, setLoadingResumes] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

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

        const result = await parseApiResponse(response);

        if (!response.ok || result?.success === false) {
          throw new Error(
            getApiErrorMessage(result) ||
              "Unable to fetch your resumes."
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
      if (!submitting && event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, submitting]);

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
  // SUBMIT APPLICATION IN BACKGROUND
  // ============================================================

  const handleApply = () => {
    if (submitting) return;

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

    // ------------------------------------------
    // PREPARE FORM DATA
    // ------------------------------------------

    const formData = new FormData();

    formData.append("candidate_id", candidateId);
    formData.append("job_id", String(jobId));

    if (newFile) {
      formData.append("file", newFile);
    } else {
      formData.append("resume_id", selectedResumeId);
    }

    setSubmitting(true);
    setError("");

    try {
      // Start request without awaiting the response.
      const request = fetch(APPLY_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: "include",
        body: formData,
      }).then(async (response) => {
        const result = await parseApiResponse(response);

        if (!response.ok || result?.success === false) {
          const serverMessage = getApiErrorMessage(result);

          throw new Error(
            serverMessage ||
              (response.status === 409
                ? "You have already applied for this job."
                : "Unable to submit your application. Please try again.")
          );
        }

        const data = result?.data || {};

        console.log(
          "Application submitted successfully:",
          data
        );

        return data;
      });

      // ------------------------------------------
      // CLOSE BOTH MODAL WINDOWS IMMEDIATELY
      // ------------------------------------------

      if (typeof onSubmissionStarted === "function") {
        onSubmissionStarted();
      }

      // ------------------------------------------
      // HANDLE BACKGROUND SUCCESS
      // ------------------------------------------

      void request
        .then((data) => {
          if (typeof onSuccess === "function") {
            onSuccess(data);
          }
        })
        .catch((err) => {
          console.error(
            "Application Submission Error:",
            err
          );

          const message =
            err.message ||
            "Something went wrong while submitting your application.";

          // Show custom UI notification through parent.
          if (typeof onError === "function") {
            onError(message);
          } else {
            console.error("Application Error:", message);
          }
        });

    } catch (err) {
      console.error("Application Request Error:", err);

      setSubmitting(false);

      setError(
        err.message ||
          "Unable to start your application request."
      );
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div
      className="
        fixed inset-0 z-[120] flex items-center justify-center
        bg-[#0D0D0D]/55 p-4 backdrop-blur-md
      "
      onClick={() => !submitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
        className="
          relative max-h-[90vh] w-full max-w-xl overflow-y-auto
          rounded-[24px] bg-white
          shadow-[0_30px_90px_rgba(0,0,0,0.25)]
        "
        onClick={(event) => event.stopPropagation()}
      >
        {/* MODAL HEADER */}

        <div className="
          relative overflow-hidden px-6 pb-7 pt-8
          sm:px-8 sm:pb-8 sm:pt-9
        ">
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-x-0 top-0
              h-[220px]
              bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.09),transparent_65%)]
            "
          />

          <div className="
            relative flex items-start justify-between gap-4
          ">
            <div className="min-w-0">
              <span className="
                inline-flex items-center gap-2 rounded-full
                border border-[#E5E7EB] bg-white px-3 py-1.5
                text-[10px] font-semibold uppercase
                tracking-[0.18em] text-[#6B7280] shadow-sm
              ">
                <span className="
                  h-1.5 w-1.5 rounded-full bg-[#C83214]
                " />
                JobNest Application
              </span>

              <h2
                id="apply-modal-title"
                className="
                  mt-4 text-[26px] font-bold leading-[1.15]
                  tracking-[-0.02em] text-[#121212] sm:text-[30px]
                "
              >
                Apply for Job
              </h2>

              <p className="
                mt-2 max-w-sm truncate text-[13px]
                font-medium text-[#6B7280]
              ">
                {job?.job_title || job?.title || job?.name}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close application modal"
              className="
                flex h-9 w-9 shrink-0 items-center
                justify-center rounded-full border
                border-[#E5E7EB] bg-white text-[#121212]
                shadow-sm transition-all duration-200
                hover:bg-[#F7F7F8]
                disabled:cursor-not-allowed disabled:opacity-50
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
        </div>

        {/* MODAL CONTENT */}

        <div className="space-y-6 px-6 pb-8 sm:px-8 sm:pb-9">

          {/* AUTHENTICATION ERROR */}

          {authError && (
            <div className="
              rounded-[18px] border border-[#FEE2E2]
              bg-[#FEF2F2] p-5
            ">
              <div className="flex items-start gap-3">
                <span className="
                  mt-0.5 flex h-5 w-5 shrink-0 items-center
                  justify-center rounded-full bg-[#DC2626]
                  text-[11px] font-bold text-white
                ">
                  !
                </span>

                <div className="min-w-0 flex-1">
                  <p className="
                    text-[13px] font-medium leading-6 text-[#DC2626]
                  ">
                    {authError}
                  </p>

                  <a
                    href="/Auth/Login"
                    className="
                      mt-3 inline-flex items-center gap-1.5
                      rounded-full bg-[#0D0D0D] px-4 py-2
                      text-[12px] font-semibold text-white
                      shadow-[0_6px_16px_rgba(0,0,0,0.15)]
                      transition-all duration-200 hover:bg-[#222]
                    "
                  >
                    Go to Login <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {!authError && (
            <>
              {/* EXISTING RESUMES */}

              <section>
                <div className="mb-4">
                  <p className="
                    text-[10px] font-semibold uppercase
                    tracking-[0.18em] text-[#C83214]
                  ">
                    Your Documents
                  </p>

                  <h3 className="
                    mt-1.5 text-[17px] font-bold
                    tracking-[-0.01em] text-[#121212]
                  ">
                    Select Your CV
                  </h3>

                  <p className="
                    mt-1.5 text-[13px] text-[#6B7280]
                  ">
                    Choose one of your previously uploaded CVs.
                  </p>
                </div>

                {loadingResumes ? (
                  <div className="space-y-2.5">
                    {Array.from({ length: 2 }).map((_, index) => (
                      <div
                        key={index}
                        className="
                          flex items-center gap-4 rounded-[18px]
                          bg-[#F7F7F8] p-4
                        "
                      >
                        <div className="
                          h-4 w-4 animate-pulse rounded-full
                          bg-[#E5E7EB]
                        " />

                        <div className="
                          h-10 w-10 animate-pulse rounded-full
                          bg-[#E5E7EB]
                        " />

                        <div className="flex-1 space-y-2">
                          <div className="
                            h-3 w-2/3 animate-pulse rounded
                            bg-[#E5E7EB]
                          " />

                          <div className="
                            h-2.5 w-1/3 animate-pulse rounded
                            bg-[#E5E7EB]
                          " />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {resumes.length > 0 ? (
                      resumes.map((resume) => {
                        const isSelected =
                          selectedResumeId ===
                          String(resume.resume_id);

                        return (
                          <label
                            key={resume.resume_id}
                            className={`
                              flex cursor-pointer items-center gap-3.5
                              rounded-[18px] border p-4
                              transition-all duration-200
                              ${
                                isSelected
                                  ? "border-[#C83214] bg-[#FEF2F2] shadow-[0_6px_20px_rgba(200,50,20,0.08)]"
                                  : "border-transparent bg-[#F7F7F8] hover:bg-[#F3F4F6]"
                              }
                            `}
                          >
                            <input
                              type="radio"
                              name="resume"
                              value={resume.resume_id}
                              checked={isSelected}
                              onChange={() =>
                                handleResumeSelect(resume.resume_id)
                              }
                              className="sr-only"
                              disabled={submitting}
                            />

                            <span className={`
                              flex h-4 w-4 shrink-0 items-center
                              justify-center rounded-full border-2
                              transition-all duration-150
                              ${
                                isSelected
                                  ? "border-[#C83214] bg-[#C83214]"
                                  : "border-[#D1D5DB] bg-white"
                              }
                            `}>
                              {isSelected && (
                                <span className="
                                  h-1.5 w-1.5 rounded-full bg-white
                                " />
                              )}
                            </span>

                            <div className={`
                              flex h-10 w-10 shrink-0 items-center
                              justify-center rounded-full
                              transition-colors duration-200
                              ${
                                isSelected
                                  ? "bg-[#C83214] text-white"
                                  : "bg-white text-[#121212]"
                              }
                            `}>
                              <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                              </svg>
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="
                                break-all text-[13px] font-semibold
                                text-[#121212]
                              ">
                                {resume.file_name}
                              </p>

                              <p className="
                                mt-0.5 text-[11px] text-[#9CA3AF]
                              ">
                                Uploaded:{" "}
                                {resume.uploaded_at
                                  ? new Date(
                                      resume.uploaded_at
                                    ).toLocaleDateString()
                                  : "Available"}
                              </p>
                            </div>

                            {isSelected && (
                              <span className="
                                shrink-0 rounded-full bg-[#C83214]
                                px-2.5 py-1 text-[10px] font-semibold
                                uppercase tracking-wider text-white
                              ">
                                Selected
                              </span>
                            )}
                          </label>
                        );
                      })
                    ) : (
                      <div className="
                        rounded-[18px] border-2 border-dashed
                        border-[#E5E7EB] bg-[#F7F7F8]
                        p-6 text-center
                      ">
                        <div className="
                          mx-auto flex h-12 w-12 items-center
                          justify-center rounded-full bg-white
                          text-[#9CA3AF] shadow-sm
                        ">
                          <svg
                            className="h-5 w-5"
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

                        <p className="
                          mt-3 text-[13px] font-semibold text-[#121212]
                        ">
                          No saved CV found
                        </p>

                        <p className="
                          mt-1 text-[12px] leading-5 text-[#6B7280]
                        ">
                          Upload a new CV below to continue.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* DIVIDER */}

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#F3F4F6]" />

                <span className="
                  text-[10px] font-semibold uppercase
                  tracking-[0.2em] text-[#9CA3AF]
                ">
                  Or
                </span>

                <div className="h-px flex-1 bg-[#F3F4F6]" />
              </div>

              {/* UPLOAD NEW CV */}

              <section>
                <div className="mb-4">
                  <p className="
                    text-[10px] font-semibold uppercase
                    tracking-[0.18em] text-[#C83214]
                  ">
                    New Document
                  </p>

                  <h3 className="
                    mt-1.5 text-[17px] font-bold
                    tracking-[-0.01em] text-[#121212]
                  ">
                    Upload a New CV
                  </h3>

                  <p className="
                    mt-1.5 text-[13px] text-[#6B7280]
                  ">
                    PDF or DOCX format, maximum 5 MB.
                  </p>
                </div>

                <label className={`
                  group flex cursor-pointer flex-col items-center
                  justify-center rounded-[20px] border-2
                  border-dashed px-5 py-7 text-center
                  transition-all duration-200
                  ${
                    newFile
                      ? "border-[#C83214] bg-[#FEF2F2]"
                      : "border-[#E5E7EB] bg-[#F7F7F8] hover:border-[#C83214] hover:bg-white"
                  }
                `}>
                  <span className={`
                    flex h-14 w-14 items-center justify-center
                    rounded-full transition-all duration-200
                    group-hover:scale-105
                    ${
                      newFile
                        ? "bg-[#C83214] text-white"
                        : "bg-white text-[#121212] shadow-sm"
                    }
                  `}>
                    {newFile ? (
                      <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg
                        className="h-6 w-6"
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
                    )}
                  </span>

                  <span className="
                    mt-4 max-w-full break-all text-[13px]
                    font-semibold text-[#121212]
                  ">
                    {newFile
                      ? newFile.name
                      : "Click to upload your CV"}
                  </span>

                  <span className="
                    mt-1.5 text-[11px] font-medium text-[#9CA3AF]
                  ">
                    PDF / DOCX · Maximum 5 MB
                  </span>

                  <input
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={submitting}
                  />
                </label>

                {newFile && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewFile(null);
                      setError("");
                    }}
                    disabled={submitting}
                    className="
                      mt-3 inline-flex items-center gap-1.5
                      text-[12px] font-semibold text-[#DC2626]
                      transition hover:text-[#B91C1C]
                      disabled:opacity-50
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
                      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    </svg>

                    Remove selected file
                  </button>
                )}
              </section>

              {/* VALIDATION ERROR */}

              {error && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="
                    flex items-start gap-3 rounded-[16px]
                    border border-[#FEE2E2] bg-[#FEF2F2]
                    px-4 py-3
                  "
                >
                  <span className="
                    flex h-5 w-5 shrink-0 items-center
                    justify-center rounded-full bg-[#DC2626]
                    text-[11px] font-bold text-white
                  ">
                    !
                  </span>

                  <p className="
                    pt-0.5 text-[12px] font-medium
                    leading-5 text-[#DC2626]
                  ">
                    {error}
                  </p>
                </div>
              )}

              {/* ACTION BUTTONS */}

              <div className="
                flex flex-col-reverse gap-3 border-t
                border-[#F3F4F6] pt-6 sm:flex-row sm:justify-end
              ">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="
                    inline-flex items-center justify-center gap-2
                    rounded-full border border-[#E5E7EB] bg-white
                    px-7 py-3 text-[13px] font-medium text-[#121212]
                    shadow-sm transition-all duration-200
                    hover:bg-[#F7F7F8]
                    disabled:cursor-not-allowed disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleApply}
                  disabled={
                    submitting ||
                    loadingResumes ||
                    !!authError
                  }
                  className="
                    inline-flex items-center justify-center gap-2
                    rounded-full bg-[#0D0D0D] px-7 py-3
                    text-[13px] font-semibold text-white
                    shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                    transition-all duration-200 hover:bg-[#222]
                    hover:-translate-y-0.5
                    focus:outline-none focus:ring-2
                    focus:ring-[#C83214]/40 focus:ring-offset-2
                    disabled:cursor-not-allowed disabled:opacity-60
                    disabled:hover:translate-y-0
                  "
                >
                  {submitting ? (
                    <>
                      <span className="
                        h-3.5 w-3.5 animate-spin rounded-full
                        border-2 border-white/30 border-t-white
                      " />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Application
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyJobModal;
