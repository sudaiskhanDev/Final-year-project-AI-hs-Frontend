
"use client";

import { useEffect, useState, useCallback } from "react";
import ApplyJobModal from "@/components/Jobs/ApplyJobModal";

const getValue = (...values) => {
  const value = values.find(
    (item) =>
      item !== undefined &&
      item !== null &&
      String(item).trim() !== ""
  );

  return value === undefined ? "" : String(value);
};

const JobDetailsModal = ({ job, onClose }) => {
  const [showApplyModal, setShowApplyModal] = useState(false);

  const closeApplyModal = useCallback(() => {
    setShowApplyModal(false);
  }, []);

  const handleApplicationSuccess = useCallback((data) => {
    console.log("Application submitted:", data);
    setShowApplyModal(false);
  }, []);

  // ESCAPE KEY AND BODY SCROLL
  useEffect(() => {
    if (!job || showApplyModal) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [job, onClose, showApplyModal]);

  if (!job) return null;

  // JOB DATA
  const title = getValue(
    job.job_title,
    job.title,
    job.name
  ) || "Untitled Position";

  const description = getValue(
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

  return (
    <>
      {/* JOB DETAILS MODAL */}
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1A1817]/45 backdrop-blur-md p-4"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-modal-title"
          className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[30px] border border-white/70 bg-[#F7F7F5] shadow-[0_30px_90px_rgba(0,0,0,0.18)]"
          onClick={(event) => event.stopPropagation()}
        >

          {/* MODAL HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#281E1C] via-[#342723] to-[#493831] px-6 py-9 sm:px-9">

            {/* Decorative background elements */}
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />

            <div className="absolute -right-5 -top-10 h-44 w-44 rounded-full border border-white/10" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-6 top-6 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              ✕
            </button>

            <div className="relative z-10">

              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#D5C5B9]">
                Job Details
              </p>

              <h2
                id="job-modal-title"
                className="max-w-lg pr-10 text-2xl font-semibold leading-snug tracking-tight text-[#FAF8F5] sm:text-3xl"
              >
                {title}
              </h2>

              {jobId && (
                <p className="mt-4 text-sm text-[#C5B7AE]">
                  Job Reference: #{jobId}
                </p>
              )}

              {jobType && (
                <span className="mt-5 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-[#F5EEE8]">
                  {jobType}
                </span>
              )}

            </div>
          </div>


          {/* MODAL CONTENT */}
          <div className="space-y-8 p-6 sm:p-9">

            {/* JOB DESCRIPTION */}
            <section>

              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A8C83]">
                  Overview
                </p>

                <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#281E1C]">
                  Job Description
                </h3>
              </div>

              <div className="rounded-[22px] border border-white bg-white/65 p-5 shadow-[0_8px_25px_rgba(0,0,0,0.025)] sm:p-6">
                <p className="whitespace-pre-line text-sm leading-7 text-[#706963]">
                  {description}
                </p>
              </div>

            </section>


            {/* JOB INFORMATION */}
            <section>

              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A8C83]">
                  Position Details
                </p>

                <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#281E1C]">
                  Job Information
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {/* EMPLOYMENT TYPE */}
                {jobType && (
                  <div className="rounded-[20px] border border-white bg-white/70 p-5 transition hover:shadow-md">

                    <p className="text-xs font-medium text-[#99918A]">
                      Employment Type
                    </p>

                    <p className="mt-3 text-sm font-semibold capitalize text-[#281E1C]">
                      {jobType}
                    </p>

                  </div>
                )}


                {/* REQUIRED EXPERIENCE */}
                {experience && (
                  <div className="rounded-[20px] border border-white bg-white/70 p-5 transition hover:shadow-md">

                    <p className="text-xs font-medium text-[#99918A]">
                      Required Experience
                    </p>

                    <p className="mt-3 text-sm font-semibold text-[#281E1C]">
                      {experience}
                    </p>

                  </div>
                )}


                {/* APPLICATION DEADLINE */}
                {deadline && (
                  <div className="rounded-[20px] border border-white bg-white/70 p-5 transition hover:shadow-md">

                    <p className="text-xs font-medium text-[#99918A]">
                      Application Deadline
                    </p>

                    <p className="mt-3 text-sm font-semibold text-[#281E1C]">
                      {deadline}
                    </p>

                  </div>
                )}


                {/* JOB REFERENCE */}
                {jobId && (
                  <div className="rounded-[20px] border border-white bg-white/70 p-5 transition hover:shadow-md">

                    <p className="text-xs font-medium text-[#99918A]">
                      Job Reference
                    </p>

                    <p className="mt-3 text-sm font-semibold text-[#281E1C]">
                      #{jobId}
                    </p>

                  </div>
                )}

              </div>

            </section>


            {/* MODAL FOOTER */}
            <div className="flex flex-col-reverse gap-3 border-t border-[#E7E4DF] pt-6 sm:flex-row sm:justify-between">

              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#DAD5CF] bg-white/70 px-7 py-3.5 text-sm font-medium text-[#514740] transition hover:bg-[#EBE8E3]"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => setShowApplyModal(true)}
                className="rounded-full bg-[#281E1C] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(40,30,28,0.16)] transition hover:-translate-y-0.5 hover:bg-[#40312D]"
              >
                Apply Now →
              </button>

            </div>

          </div>

        </div>
      </div>


      {/* APPLY JOB MODAL */}
      {showApplyModal && (
        <ApplyJobModal
          job={job}
          onClose={closeApplyModal}
          onSuccess={handleApplicationSuccess}
        />
      )}

    </>
  );
};

export default JobDetailsModal;
