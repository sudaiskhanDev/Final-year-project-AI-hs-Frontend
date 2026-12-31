// "use client";

// import { useEffect, useState, useCallback } from "react";
// import ApplyJobModal from "@/components/Jobs/ApplyJobModal";

// const getValue = (...values) => {
//   const value = values.find(
//     (item) =>
//       item !== undefined &&
//       item !== null &&
//       String(item).trim() !== ""
//   );

//   return value === undefined ? "" : String(value);
// };

// const JobDetailsModal = ({ job, onClose }) => {
//   const [showApplyModal, setShowApplyModal] = useState(false);

//   const closeApplyModal = useCallback(() => {
//     setShowApplyModal(false);
//   }, []);

//   const handleApplicationSuccess = useCallback((data) => {
//     console.log("Application submitted:", data);
//     setShowApplyModal(false);
//   }, []);

//   // ESCAPE KEY AND BODY SCROLL
//   useEffect(() => {
//     if (!job || showApplyModal) return;

//     const handleEscape = (event) => {
//       if (event.key === "Escape") onClose();
//     };

//     document.addEventListener("keydown", handleEscape);
//     document.body.style.overflow = "hidden";

//     return () => {
//       document.removeEventListener("keydown", handleEscape);
//       document.body.style.overflow = "";
//     };
//   }, [job, onClose, showApplyModal]);

//   if (!job) return null;

//   // JOB DATA
//   const title =
//     getValue(job.job_title, job.title, job.name) || "Untitled Position";

//   const description =
//     getValue(job.job_description, job.description, job.job_summary) ||
//     "No description available.";

//   const jobId = getValue(job.job_id, job.id);

//   const experience = getValue(
//     job.required_experience,
//     job.experience_required
//   );

//   const deadline = getValue(
//     job.due_date,
//     job.application_deadline,
//     job.deadline
//   );

//   const jobType = getValue(job.employment_type, job.job_type);

//   return (
//     <>
//       {/* ==========================================================
//           JOB DETAILS MODAL
//       ========================================================== */}
//       <div
//         className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D0D0D]/55 p-4 backdrop-blur-md"
//         onClick={onClose}
//       >
//         <div
//           role="dialog"
//           aria-modal="true"
//           aria-labelledby="job-modal-title"
//           className="
//             relative max-h-[90vh] w-full max-w-2xl overflow-y-auto
//             rounded-[24px] bg-white
//             shadow-[0_30px_90px_rgba(0,0,0,0.25)]
//           "
//           onClick={(event) => event.stopPropagation()}
//         >

//           {/* ==========================================================
//               MODAL HEADER — Light, subtle crimson glow
//           ========================================================== */}
//           <div className="relative overflow-hidden px-6 pb-7 pt-8 sm:px-9 sm:pb-8 sm:pt-9">

//             {/* Subtle top crimson ambient glow */}
//             <div
//               aria-hidden="true"
//               className="
//                 pointer-events-none absolute inset-x-0 top-0 h-[240px]
//                 bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.09),transparent_65%)]
//               "
//             />

//             {/* Close button */}
//             <button
//               type="button"
//               onClick={onClose}
//               aria-label="Close modal"
//               className="
//                 absolute right-5 top-5 z-10 flex h-9 w-9 items-center
//                 justify-center rounded-full border border-[#E5E7EB] bg-white
//                 text-[#121212] shadow-sm transition-all duration-200
//                 hover:bg-[#F7F7F8] hover:-translate-y-0.5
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

//             {/* Eyebrow pill */}
//             <span className="relative inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
//               <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
//               Job Details
//             </span>

//             {/* Title */}
//             <h2
//               id="job-modal-title"
//               className="
//                 relative mt-5 max-w-lg pr-10 text-[26px] font-bold
//                 leading-[1.15] tracking-[-0.02em] text-[#121212]
//                 sm:text-[32px]
//               "
//             >
//               {title}
//             </h2>

//             {/* Meta row */}
//             <div className="relative mt-4 flex flex-wrap items-center gap-3">

//               {jobId && (
//                 <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] tabular-nums">
//                   <svg
//                     className="h-3.5 w-3.5 text-[#9CA3AF]"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="1.8"
//                   >
//                     <path d="M7 20l4-16M13 4l4 16M4 9h16M4 15h16" />
//                   </svg>
//                   Job Ref: #{jobId}
//                 </span>
//               )}

//               {jobType && (
//                 <>
//                   {jobId && <span className="h-3 w-px bg-[#E5E7EB]" />}
//                   <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] px-3 py-1 text-[11px] font-semibold text-[#C83214]">
//                     <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
//                     {jobType}
//                   </span>
//                 </>
//               )}

//             </div>

//           </div>


//           {/* ==========================================================
//               MODAL CONTENT
//           ========================================================== */}
//           <div className="space-y-7 px-6 pb-8 sm:px-9 sm:pb-9">

//             {/* ============ JOB DESCRIPTION ============ */}
//             <section>

//               <div className="mb-4">
//                 <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
//                   Overview
//                 </p>
//                 <h3 className="mt-1.5 text-[19px] font-bold tracking-[-0.01em] text-[#121212]">
//                   Job Description
//                 </h3>
//               </div>

//               <div className="rounded-[20px] bg-[#F7F7F8] p-5 sm:p-6">
//                 <p className="whitespace-pre-line text-[13.5px] leading-7 text-[#4B5563]">
//                   {description}
//                 </p>
//               </div>

//             </section>


//             {/* ============ JOB INFORMATION ============ */}
//             <section>

//               <div className="mb-4">
//                 <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
//                   Position Details
//                 </p>
//                 <h3 className="mt-1.5 text-[19px] font-bold tracking-[-0.01em] text-[#121212]">
//                   Job Information
//                 </h3>
//               </div>

//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

//                 {/* EMPLOYMENT TYPE */}
//                 {jobType && (
//                   <div className="rounded-[18px] bg-[#F7F7F8] p-4 transition-all duration-200 hover:bg-[#F3F4F6]">
//                     <div className="flex items-center gap-2">
//                       <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#121212] shadow-sm">
//                         <svg
//                           className="h-3.5 w-3.5"
//                           viewBox="0 0 24 24"
//                           fill="none"
//                           stroke="currentColor"
//                           strokeWidth="1.8"
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                         >
//                           <rect x="3" y="7" width="18" height="13" rx="2.5" />
//                           <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
//                         </svg>
//                       </span>
//                       <p className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
//                         Employment Type
//                       </p>
//                     </div>
//                     <p className="mt-2.5 text-[14px] font-semibold capitalize text-[#121212]">
//                       {jobType}
//                     </p>
//                   </div>
//                 )}

//                 {/* REQUIRED EXPERIENCE */}
//                 {experience && (
//                   <div className="rounded-[18px] bg-[#F7F7F8] p-4 transition-all duration-200 hover:bg-[#F3F4F6]">
//                     <div className="flex items-center gap-2">
//                       <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#121212] shadow-sm">
//                         <svg
//                           className="h-3.5 w-3.5"
//                           viewBox="0 0 24 24"
//                           fill="none"
//                           stroke="currentColor"
//                           strokeWidth="1.8"
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                         >
//                           <circle cx="12" cy="12" r="9" />
//                           <path d="M12 7v5l3 2" />
//                         </svg>
//                       </span>
//                       <p className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
//                         Required Experience
//                       </p>
//                     </div>
//                     <p className="mt-2.5 text-[14px] font-semibold text-[#121212]">
//                       {experience}
//                     </p>
//                   </div>
//                 )}

//                 {/* APPLICATION DEADLINE */}
//                 {deadline && (
//                   <div className="rounded-[18px] bg-[#F7F7F8] p-4 transition-all duration-200 hover:bg-[#F3F4F6]">
//                     <div className="flex items-center gap-2">
//                       <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#121212] shadow-sm">
//                         <svg
//                           className="h-3.5 w-3.5"
//                           viewBox="0 0 24 24"
//                           fill="none"
//                           stroke="currentColor"
//                           strokeWidth="1.8"
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                         >
//                           <rect x="3" y="4" width="18" height="18" rx="2" />
//                           <path d="M16 2v4M8 2v4M3 10h18" />
//                         </svg>
//                       </span>
//                       <p className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
//                         Application Deadline
//                       </p>
//                     </div>
//                     <p className="mt-2.5 text-[14px] font-semibold text-[#121212]">
//                       {deadline}
//                     </p>
//                   </div>
//                 )}

//                 {/* JOB REFERENCE */}
//                 {jobId && (
//                   <div className="rounded-[18px] bg-[#F7F7F8] p-4 transition-all duration-200 hover:bg-[#F3F4F6]">
//                     <div className="flex items-center gap-2">
//                       <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#121212] shadow-sm">
//                         <svg
//                           className="h-3.5 w-3.5"
//                           viewBox="0 0 24 24"
//                           fill="none"
//                           stroke="currentColor"
//                           strokeWidth="1.8"
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                         >
//                           <path d="M7 20l4-16M13 4l4 16M4 9h16M4 15h16" />
//                         </svg>
//                       </span>
//                       <p className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
//                         Job Reference
//                       </p>
//                     </div>
//                     <p className="mt-2.5 text-[14px] font-semibold tabular-nums text-[#121212]">
//                       #{jobId}
//                     </p>
//                   </div>
//                 )}

//               </div>

//             </section>


//             {/* ==========================================================
//                 MODAL FOOTER
//             ========================================================== */}
//             <div className="flex flex-col-reverse gap-3 border-t border-[#F3F4F6] pt-6 sm:flex-row sm:justify-between">

//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="
//                   inline-flex items-center justify-center gap-2
//                   rounded-full border border-[#E5E7EB] bg-white px-7 py-3
//                   text-[13px] font-medium text-[#121212] shadow-sm
//                   transition-all duration-200 hover:bg-[#F7F7F8]
//                   hover:-translate-y-0.5
//                 "
//               >
//                 Close
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setShowApplyModal(true)}
//                 className="
//                   inline-flex items-center justify-center gap-2
//                   rounded-full bg-[#0D0D0D] px-7 py-3 text-[13px]
//                   font-semibold text-white
//                   shadow-[0_8px_20px_rgba(0,0,0,0.15)]
//                   transition-all duration-200
//                   hover:bg-[#222] hover:-translate-y-0.5
//                   focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
//                   focus:ring-offset-2
//                 "
//               >
//                 Apply Now <span aria-hidden="true">→</span>
//               </button>

//             </div>

//           </div>

//         </div>
//       </div>


//       {/* ==========================================================
//           APPLY JOB MODAL
//       ========================================================== */}
//       {showApplyModal && (
//         <ApplyJobModal
//           job={job}
//           onClose={closeApplyModal}
//           onSuccess={handleApplicationSuccess}
//         />
//       )}
//     </>
//   );
// };

// export default JobDetailsModal;



"use client";

import { useEffect, useState, useCallback } from "react";
import ApplyJobModal from "@/components/Jobs/ApplyJobModal";

// ============================================================
// SAFE VALUE HELPER
// ============================================================

const getValue = (...values) => {
  const value = values.find(
    (item) =>
      item !== undefined &&
      item !== null &&
      String(item).trim() !== ""
  );

  return value === undefined ? "" : String(value);
};

// ============================================================
// JOB DETAILS MODAL
// ============================================================

const JobDetailsModal = ({ job, onClose }) => {
  const [showJobDetails, setShowJobDetails] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [notification, setNotification] = useState(null);

  // ============================================================
  // CLOSE APPLY MODAL
  // ============================================================

  const closeApplyModal = useCallback(() => {
    setShowApplyModal(false);
  }, []);

  // ============================================================
  // SUBMISSION STARTED
  // HIDE BOTH MODALS IMMEDIATELY
  // KEEP THIS COMPONENT MOUNTED FOR BACKGROUND RESPONSE
  // ============================================================

  const handleSubmissionStarted = useCallback(() => {
    setNotification(null);

    setShowApplyModal(false);
    setShowJobDetails(false);
  }, []);

  // ============================================================
  // APPLICATION SUCCESS
  // CLOSE THE JOB DETAILS COMPONENT
  // ============================================================

  const handleApplicationSuccess = useCallback(
    (data) => {
      console.log("Application submitted successfully:", data);

      setNotification(null);
      setShowApplyModal(false);
      setShowJobDetails(false);

      // Parent component can now remove this modal.
      onClose();
    },
    [onClose]
  );

  // ============================================================
  // APPLICATION ERROR
  // SHOW CUSTOM JOBNEST UI NOTIFICATION
  // ============================================================

  const handleApplicationError = useCallback((message) => {
    const errorMessage =
      message ||
      "Something went wrong while submitting your application.";

    const isDuplicate = errorMessage
      .toLowerCase()
      .includes("already applied");

    setNotification({
      title: isDuplicate
        ? "Already Applied"
        : "Application Failed",
      message: errorMessage,
      type: "error",
    });

    // Both modals remain closed.
    setShowApplyModal(false);
    setShowJobDetails(false);
  }, []);

  // ============================================================
  // DISMISS NOTIFICATION
  // ============================================================

  const dismissNotification = useCallback(() => {
    setNotification(null);
  }, []);

  // ============================================================
  // LOCK BODY SCROLL ONLY WHILE JOB DETAILS IS VISIBLE
  // ============================================================

  useEffect(() => {
    if (!job || !showJobDetails) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [job, showJobDetails]);

  // ============================================================
  // ESCAPE KEY
  // ============================================================

  useEffect(() => {
    if (!job || !showJobDetails || showApplyModal) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [job, showJobDetails, showApplyModal, onClose]);

  if (!job) return null;

  // ============================================================
  // JOB DATA
  // ============================================================

  const title =
    getValue(job.job_title, job.title, job.name) ||
    "Untitled Position";

  const description =
    getValue(
      job.job_description,
      job.description,
      job.job_summary
    ) || "No description available.";

  const jobId = getValue(job.job_id, job.id);

  const experience = getValue(
    job.required_experience,
    job.experience_required
  );

  const deadline = getValue(
    job.due_date,
    job.application_deadline,
    job.deadline
  );

  const jobType = getValue(
    job.employment_type,
    job.job_type
  );

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <>
      {/* ==========================================================
          JOB DETAILS MODAL
      ========================================================== */}

      {showJobDetails && (
        <div
          className="
            fixed inset-0 z-[100] flex items-center
            justify-center bg-[#0D0D0D]/55 p-4 backdrop-blur-md
          "
          onClick={onClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-modal-title"
            className="
              relative max-h-[90vh] w-full max-w-2xl
              overflow-y-auto rounded-[24px] bg-white
              shadow-[0_30px_90px_rgba(0,0,0,0.25)]
            "
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="
              relative overflow-hidden px-6 pb-7 pt-8
              sm:px-9 sm:pb-8 sm:pt-9
            ">
              <div
                aria-hidden="true"
                className="
                  pointer-events-none absolute inset-x-0 top-0
                  h-[240px]
                  bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.09),transparent_65%)]
                "
              />

              {/* CLOSE BUTTON */}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="
                  absolute right-5 top-5 z-10 flex h-9 w-9
                  items-center justify-center rounded-full
                  border border-[#E5E7EB] bg-white text-[#121212]
                  shadow-sm transition-all duration-200
                  hover:bg-[#F7F7F8] hover:-translate-y-0.5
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

              {/* EYEBROW */}

              <span className="
                relative inline-flex items-center gap-2
                rounded-full border border-[#E5E7EB] bg-white
                px-3 py-1.5 text-[10px] font-semibold
                uppercase tracking-[0.18em] text-[#6B7280] shadow-sm
              ">
                <span className="
                  h-1.5 w-1.5 rounded-full bg-[#C83214]
                " />
                Job Details
              </span>

              {/* JOB TITLE */}

              <h2
                id="job-modal-title"
                className="
                  relative mt-5 max-w-lg pr-10 text-[26px]
                  font-bold leading-[1.15] tracking-[-0.02em]
                  text-[#121212] sm:text-[32px]
                "
              >
                {title}
              </h2>

              {/* JOB META */}

              <div className="
                relative mt-4 flex flex-wrap items-center gap-3
              ">
                {jobId && (
                  <span className="
                    inline-flex items-center gap-1.5
                    text-[12px] font-medium text-[#6B7280]
                    tabular-nums
                  ">
                    <svg
                      className="h-3.5 w-3.5 text-[#9CA3AF]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M7 20l4-16M13 4l4 16M4 9h16M4 15h16" />
                    </svg>

                    Job Ref: #{jobId}
                  </span>
                )}

                {jobType && (
                  <>
                    {jobId && (
                      <span className="h-3 w-px bg-[#E5E7EB]" />
                    )}

                    <span className="
                      inline-flex items-center gap-1.5
                      rounded-full bg-[#FEF2F2] px-3 py-1
                      text-[11px] font-semibold text-[#C83214]
                    ">
                      <span className="
                        h-1.5 w-1.5 rounded-full bg-[#C83214]
                      " />
                      {jobType}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* MODAL CONTENT */}

            <div className="
              space-y-7 px-6 pb-8 sm:px-9 sm:pb-9
            ">
              {/* JOB DESCRIPTION */}

              <section>
                <div className="mb-4">
                  <p className="
                    text-[10px] font-semibold uppercase
                    tracking-[0.18em] text-[#C83214]
                  ">
                    Overview
                  </p>

                  <h3 className="
                    mt-1.5 text-[19px] font-bold
                    tracking-[-0.01em] text-[#121212]
                  ">
                    Job Description
                  </h3>
                </div>

                <div className="
                  rounded-[20px] bg-[#F7F7F8] p-5 sm:p-6
                ">
                  <p className="
                    whitespace-pre-line text-[13.5px]
                    leading-7 text-[#4B5563]
                  ">
                    {description}
                  </p>
                </div>
              </section>

              {/* JOB INFORMATION */}

              <section>
                <div className="mb-4">
                  <p className="
                    text-[10px] font-semibold uppercase
                    tracking-[0.18em] text-[#C83214]
                  ">
                    Position Details
                  </p>

                  <h3 className="
                    mt-1.5 text-[19px] font-bold
                    tracking-[-0.01em] text-[#121212]
                  ">
                    Job Information
                  </h3>
                </div>

                <div className="
                  grid grid-cols-1 gap-3 sm:grid-cols-2
                ">

                  {/* EMPLOYMENT TYPE */}

                  {jobType && (
                    <div className="
                      rounded-[18px] bg-[#F7F7F8] p-4
                      transition-all duration-200 hover:bg-[#F3F4F6]
                    ">
                      <div className="flex items-center gap-2">
                        <span className="
                          flex h-7 w-7 items-center justify-center
                          rounded-full bg-white text-[#121212] shadow-sm
                        ">
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="7" width="18" height="13" rx="2.5" />
                            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </span>

                        <p className="
                          text-[10px] font-medium uppercase
                          tracking-wider text-[#9CA3AF]
                        ">
                          Employment Type
                        </p>
                      </div>

                      <p className="
                        mt-2.5 text-[14px] font-semibold
                        capitalize text-[#121212]
                      ">
                        {jobType}
                      </p>
                    </div>
                  )}

                  {/* REQUIRED EXPERIENCE */}

                  {experience && (
                    <div className="
                      rounded-[18px] bg-[#F7F7F8] p-4
                      transition-all duration-200 hover:bg-[#F3F4F6]
                    ">
                      <div className="flex items-center gap-2">
                        <span className="
                          flex h-7 w-7 items-center justify-center
                          rounded-full bg-white text-[#121212] shadow-sm
                        ">
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v5l3 2" />
                          </svg>
                        </span>

                        <p className="
                          text-[10px] font-medium uppercase
                          tracking-wider text-[#9CA3AF]
                        ">
                          Required Experience
                        </p>
                      </div>

                      <p className="
                        mt-2.5 text-[14px] font-semibold text-[#121212]
                      ">
                        {experience}
                      </p>
                    </div>
                  )}

                  {/* APPLICATION DEADLINE */}

                  {deadline && (
                    <div className="
                      rounded-[18px] bg-[#F7F7F8] p-4
                      transition-all duration-200 hover:bg-[#F3F4F6]
                    ">
                      <div className="flex items-center gap-2">
                        <span className="
                          flex h-7 w-7 items-center justify-center
                          rounded-full bg-white text-[#121212] shadow-sm
                        ">
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="4" width="18" height="18" rx="2" />
                            <path d="M16 2v4M8 2v4M3 10h18" />
                          </svg>
                        </span>

                        <p className="
                          text-[10px] font-medium uppercase
                          tracking-wider text-[#9CA3AF]
                        ">
                          Application Deadline
                        </p>
                      </div>

                      <p className="
                        mt-2.5 text-[14px] font-semibold text-[#121212]
                      ">
                        {deadline}
                      </p>
                    </div>
                  )}

                  {/* JOB REFERENCE */}

                  {jobId && (
                    <div className="
                      rounded-[18px] bg-[#F7F7F8] p-4
                      transition-all duration-200 hover:bg-[#F3F4F6]
                    ">
                      <div className="flex items-center gap-2">
                        <span className="
                          flex h-7 w-7 items-center justify-center
                          rounded-full bg-white text-[#121212] shadow-sm
                        ">
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M7 20l4-16M13 4l4 16M4 9h16M4 15h16" />
                          </svg>
                        </span>

                        <p className="
                          text-[10px] font-medium uppercase
                          tracking-wider text-[#9CA3AF]
                        ">
                          Job Reference
                        </p>
                      </div>

                      <p className="
                        mt-2.5 text-[14px] font-semibold
                        tabular-nums text-[#121212]
                      ">
                        #{jobId}
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* MODAL FOOTER */}

              <div className="
                flex flex-col-reverse gap-3 border-t
                border-[#F3F4F6] pt-6 sm:flex-row sm:justify-between
              ">
                <button
                  type="button"
                  onClick={onClose}
                  className="
                    inline-flex items-center justify-center gap-2
                    rounded-full border border-[#E5E7EB] bg-white
                    px-7 py-3 text-[13px] font-medium text-[#121212]
                    shadow-sm transition-all duration-200
                    hover:bg-[#F7F7F8] hover:-translate-y-0.5
                  "
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNotification(null);
                    setShowApplyModal(true);
                  }}
                  className="
                    inline-flex items-center justify-center gap-2
                    rounded-full bg-[#0D0D0D] px-7 py-3
                    text-[13px] font-semibold text-white
                    shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                    transition-all duration-200
                    hover:bg-[#222] hover:-translate-y-0.5
                    focus:outline-none focus:ring-2
                    focus:ring-[#C83214]/40 focus:ring-offset-2
                  "
                >
                  Apply Now <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================================
          APPLY JOB MODAL
      ========================================================== */}

      {showApplyModal && showJobDetails && (
        <ApplyJobModal
          job={job}
          onClose={closeApplyModal}
          onSubmissionStarted={handleSubmissionStarted}
          onSuccess={handleApplicationSuccess}
          onError={handleApplicationError}
        />
      )}

      {/* ==========================================================
          CUSTOM JOBNEST ERROR NOTIFICATION
          DISPLAYED AFTER BOTH MODALS ARE CLOSED
      ========================================================== */}

      {notification && (
        <div
          className="
            fixed right-4 top-5 z-[200] w-[calc(100%-2rem)]
            max-w-[420px] animate-in fade-in slide-in-from-top-3
          "
          role="alert"
          aria-live="assertive"
        >
          <div className="
            overflow-hidden rounded-[20px] border
            border-[#FECACA] bg-white
            shadow-[0_20px_60px_rgba(0,0,0,0.16)]
          ">
            <div className="flex items-start gap-3 p-5">
              {/* ERROR ICON */}

              <div className="
                flex h-10 w-10 shrink-0 items-center
                justify-center rounded-full bg-[#FEF2F2]
                text-[#DC2626]
              ">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </svg>
              </div>

              {/* ERROR MESSAGE */}

              <div className="min-w-0 flex-1">
                <p className="
                  text-[14px] font-bold tracking-tight
                  text-[#121212]
                ">
                  {notification.title}
                </p>

                <p className="
                  mt-1.5 break-words text-[12px]
                  leading-6 text-[#6B7280]
                ">
                  {notification.message}
                </p>

                <p className="
                  mt-2 text-[10px] font-medium
                  uppercase tracking-[0.12em] text-[#9CA3AF]
                ">
                  JobNest Application
                </p>
              </div>

              {/* DISMISS BUTTON */}

              <button
                type="button"
                onClick={dismissNotification}
                aria-label="Dismiss notification"
                className="
                  flex h-8 w-8 shrink-0 items-center
                  justify-center rounded-full text-[#9CA3AF]
                  transition hover:bg-[#F7F7F8] hover:text-[#121212]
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
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* BOTTOM ACCENT */}

            <div className="h-1 w-full bg-[#FEE2E2]">
              <div className="h-full w-1/3 bg-[#C83214]" />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default JobDetailsModal;
