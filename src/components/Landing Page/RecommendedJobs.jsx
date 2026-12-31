
"use client";

import React, { useEffect, useState } from "react";
import JobDetailsModal from "@/components/Jobs/JobDetailsModal";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const RecommendedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [minimumScore, setMinimumScore] = useState(80);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Stores the job selected through Learn More
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    const fetchRecommendedJobs = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        // No personalized recommendations for guests
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch(
          `${API_URL}/api/recommendations/suggested-jobs/`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            setJobs([]);
            return;
          }

          throw new Error(
            result.message || "Failed to fetch recommended jobs."
          );
        }

        if (result.success && result.data) {
          setJobs(result.data.recommended_jobs || []);
          setMinimumScore(result.data.minimum_match_score ?? 80);
        } else {
          throw new Error(
            result.message || "Unable to load recommendations."
          );
        }
      } catch (err) {
        console.error("Recommendation API Error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendedJobs();
  }, []);

  // Close job details modal
  const handleCloseDetails = () => {
    setSelectedJob(null);
  };

  // Do not show section when user has no recommendations
  if (!loading && !error && jobs.length === 0) {
    return null;
  }

  return (
    <>
      <section className="w-full bg-[#f7f7f5] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          {/* Section Header */}
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#88857f]">
                Personalized For You
              </p>

              <h2 className="text-2xl font-semibold tracking-tight text-[#24231f] sm:text-3xl">
                Recommended Jobs
              </h2>

              <p className="mt-2 text-sm text-[#77746e]">
                Opportunities matched with your skills and qualifications.
              </p>
            </div>

            {!loading && jobs.length > 0 && (
              <span className="text-sm text-[#77746e]">
                {jobs.length} opportunities
              </span>
            )}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex gap-5 overflow-hidden">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="min-w-[280px] flex-1 animate-pulse rounded-3xl border border-[#e9e7e2] bg-white p-6"
                >
                  <div className="mb-5 h-10 w-10 rounded-xl bg-[#eeece7]" />
                  <div className="mb-3 h-5 w-3/4 rounded bg-[#eeece7]" />
                  <div className="mb-6 h-3 w-full rounded bg-[#eeece7]" />
                  <div className="h-8 w-1/3 rounded-full bg-[#eeece7]" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-100 bg-white p-5 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Recommended Jobs */}
          {!loading && !error && jobs.length > 0 && (
            <div className="flex gap-5 overflow-x-auto pb-4">
              {jobs.map((job) => (
                <article
                  key={job.job_id}
                  className="group flex min-w-[280px] max-w-[340px] flex-1 flex-col rounded-3xl border border-[#e9e7e2] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.025)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(0,0,0,0.07)]"
                >
                  {/* Job Icon and Match Score */}
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f2f0eb] text-[#383630]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="21"
                        height="21"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="7" width="18" height="14" rx="2" />
                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M3 12h18" />
                      </svg>
                    </div>

                    <div className="rounded-full bg-[#f0f2ed] px-3 py-1.5">
                      <span className="text-xs font-semibold text-[#52634c]">
                        {Number(job.final_match_score).toFixed(2)}% Match
                      </span>
                    </div>
                  </div>

                  {/* Job Information */}
                  <h3 className="mb-2 line-clamp-2 text-lg font-semibold leading-snug text-[#292822]">
                    {job.job_title}
                  </h3>

                  <p className="mb-5 line-clamp-3 min-h-[60px] text-sm leading-6 text-[#858179]">
                    {job.job_description ||
                      "Explore this opportunity and discover whether it matches your career goals."}
                  </p>

                  {/* Skills */}
                  {Array.isArray(job.skills) && job.skills.length > 0 && (
                    <div className="mb-5 flex flex-wrap gap-2">
                      {job.skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill.id}
                          className="rounded-full bg-[#f5f4f1] px-3 py-1.5 text-xs text-[#69665f]"
                        >
                          {skill.name}
                        </span>
                      ))}

                      {job.skills.length > 3 && (
                        <span className="rounded-full bg-[#f5f4f1] px-3 py-1.5 text-xs text-[#69665f]">
                          +{job.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bottom Information and Learn More */}
                  <div className="mt-auto border-t border-[#efede8] pt-4">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs text-[#99958d]">
                        Minimum match: {minimumScore}%
                      </span>

                      <span className="text-xs font-medium text-[#383630]">
                        Job #{job.job_id}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedJob(job)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#292822] px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#45433b] focus:outline-none focus:ring-2 focus:ring-[#292822] focus:ring-offset-2"
                    >
                      Learn More
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Existing Job Details Modal */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={handleCloseDetails}
        />
      )}
    </>
  );
};

export default RecommendedJobs;
