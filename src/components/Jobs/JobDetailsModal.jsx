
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
      {/* Job Details Modal */}
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-modal-title"
          className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="relative bg-gradient-to-br from-[#101A38] via-[#172B55] to-[#243B75] px-6 py-8 sm:px-8">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              ✕
            </button>

            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-200">
              Job Details
            </p>

            <h2
              id="job-modal-title"
              className="pr-10 text-2xl font-bold leading-snug text-white sm:text-3xl"
            >
              {title}
            </h2>

            {jobId && (
              <p className="mt-3 text-sm text-blue-200">
                Job Reference: #{jobId}
              </p>
            )}

            {jobType && (
              <span className="mt-5 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white">
                {jobType}
              </span>
            )}
          </div>

          {/* Modal Content */}
          <div className="space-y-7 p-6 sm:p-8">
            <section>
              <h3 className="mb-3 text-lg font-bold text-slate-900">
                Job Description
              </h3>

              <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
                {description}
              </p>
            </section>

            <section>
              <h3 className="mb-4 text-lg font-bold text-slate-900">
                Job Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {jobType && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-400">
                      Employment Type
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {jobType}
                    </p>
                  </div>
                )}

                {experience && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-400">
                      Required Experience
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {experience}
                    </p>
                  </div>
                )}

                {deadline && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-400">
                      Application Deadline
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {deadline}
                    </p>
                  </div>
                )}

                {jobId && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-400">
                      Job Reference
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      #{jobId}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => setShowApplyModal(true)}
                className="rounded-xl bg-[#1E3A8A] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 hover:bg-blue-800"
              >
                Apply Now →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Job Modal */}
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
