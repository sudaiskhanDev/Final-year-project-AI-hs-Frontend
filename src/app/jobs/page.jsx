"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import NavBar from "@/components/Landing Page/NavBar";
import JobDetailsModal from "@/components/Jobs/JobDetailsModal";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const JOBS_API = `${API_BASE_URL}/api/jobs/`;

const getValue = (...values) => {
  const value = values.find(
    (item) =>
      item !== undefined &&
      item !== null &&
      String(item).trim() !== ""
  );

  return value === undefined ? "" : String(value);
};

const getJobTitle = (job) =>
  getValue(job.job_title, job.title, job.name) ||
  "Untitled Position";

const getJobDescription = (job) =>
  getValue(
    job.job_description,
    job.description,
    job.job_summary
  ) || "No description available.";

const getJobId = (job) =>
  getValue(job.job_id, job.id);

const getExperience = (job) =>
  getValue(
    job.required_experience,
    job.experience_required
  );

const getDeadline = (job) =>
  getValue(
    job.due_date,
    job.application_deadline,
    job.deadline
  );

const getJobType = (job) =>
  getValue(job.employment_type, job.job_type);

const Page = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  // Fetch jobs from Django API
  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(JOBS_API, {
        method: "GET",
      });

      const result = await response.json();

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message || "Unable to fetch jobs."
        );
      }

      const jobsData = Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result)
        ? result
        : [];

      setJobs(jobsData);
    } catch (err) {
      console.error("Jobs API Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Close job details modal
  const closeModal = useCallback(() => {
    setSelectedJob(null);
  }, []);

  // Filter jobs
  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return jobs;

    return jobs.filter((job) => {
      return (
        getJobTitle(job).toLowerCase().includes(query) ||
        getJobDescription(job).toLowerCase().includes(query) ||
        getJobType(job).toLowerCase().includes(query)
      );
    });
  }, [jobs, searchTerm]);

  return (
    <div className="min-h-screen bg-[#EAEAE8] text-[#1A1817]">
      {/* Navigation Bar */}
      <NavBar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#281E1C] via-[#382C28] to-[#514139]">
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-[#C5B3A5]/10 blur-3xl" />

        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#DDD0C5]/10 blur-3xl" />

        <div className="absolute inset-0 bg-white/[0.02]" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 md:py-20">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-[#D8C9BE] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#B7A495]" />
              CAREER OPPORTUNITIES
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#F8F6F3] md:text-6xl">
              Discover Your
              <span className="block bg-gradient-to-r from-[#D9C8B9] to-[#A99585] bg-clip-text text-transparent">
                Next Opportunity
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-[#D0C7C0] md:text-lg">
              Explore exciting career opportunities, discover new
              possibilities and find the right job to build your future.
            </p>

            <div className="mt-9 flex flex-wrap gap-8">
              <div>
                <h3 className="text-3xl font-bold text-white">
                  {jobs.length}
                </h3>

                <p className="mt-1 text-sm text-[#C5B8AE]">
                  Available Jobs
                </p>
              </div>

              <div className="h-12 w-px bg-white/20" />

              <div>
                <h3 className="text-3xl font-bold text-white">
                  JobNest
                </h3>

                <p className="mt-1 text-sm text-[#C5B8AE]">
                  Your Career Partner
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-5 pb-20">
        {/* Search Panel */}
        <div className="relative -mt-8 rounded-[2rem] border border-white/80 bg-[#F8F7F4]/90 p-5 shadow-[0_12px_40px_rgba(40,30,28,0.07)] backdrop-blur-xl md:p-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#938A83]"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by job title, description or type..."
                className="w-full rounded-xl border border-[#E2DDD7] bg-[#F0EFEC] py-4 pl-12 pr-5 text-sm text-[#281E1C] outline-none transition focus:border-[#756258] focus:ring-4 focus:ring-[#756258]/10"
              />
            </div>

            <button
              type="button"
              onClick={fetchJobs}
              disabled={loading}
              className="rounded-xl bg-[#281E1C] px-7 py-4 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#493832] disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh Jobs"}
            </button>
          </div>
        </div>

        {/* Section Heading */}
        <div className="mb-8 mt-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#89766A]">
              Find Your Career
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-[#281E1C]">
              Explore Available Jobs
            </h2>

            <p className="mt-2 text-sm text-[#817A74]">
              Browse opportunities that match your interests and skills.
            </p>
          </div>

          <div className="rounded-xl border border-[#E1D9D1] bg-[#F5F1ED] px-5 py-3">
            <span className="text-2xl font-bold text-[#493832]">
              {loading ? "..." : filteredJobs.length}
            </span>

            <span className="ml-2 text-sm text-[#71665F]">
              Jobs Found
            </span>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-[1.75rem] border border-white/80 bg-[#F8F7F4] p-6 shadow-sm"
              >
                <div className="mb-5 h-12 w-12 rounded-xl bg-[#E8E4DF]" />

                <div className="mb-4 h-5 w-3/4 rounded bg-[#E8E4DF]" />

                <div className="mb-3 h-3 w-full rounded bg-[#E8E4DF]" />

                <div className="mb-8 h-3 w-5/6 rounded bg-[#E8E4DF]" />

                <div className="h-10 w-full rounded-lg bg-[#E8E4DF]" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-[2rem] border border-[#E5D7D2] bg-[#F8F7F4] p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F1E8E4] text-2xl text-[#9A6253]">
              !
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#281E1C]">
              Unable to Load Jobs
            </h3>

            <p className="mt-2 text-sm text-[#817A74]">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchJobs}
              className="mt-6 rounded-xl bg-[#281E1C] px-6 py-3 text-white transition hover:bg-[#493832]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredJobs.length === 0 && (
          <div className="rounded-[2rem] border border-white/80 bg-[#F8F7F4] px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAE4DE] text-3xl text-[#756258]">
              <span>⌕</span>
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#281E1C]">
              No Jobs Found
            </h3>

            <p className="mt-2 text-sm text-[#817A74]">
              {searchTerm
                ? "Try another keyword to find matching opportunities."
                : "There are currently no available jobs."}
            </p>

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="mt-5 font-semibold text-[#69554A] transition hover:text-[#281E1C]"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* Jobs Grid */}
        {!loading && !error && filteredJobs.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job, index) => {
              const jobId = getJobId(job);
              const title = getJobTitle(job);
              const description = getJobDescription(job);
              const experience = getExperience(job);
              const deadline = getDeadline(job);
              const jobType = getJobType(job);

              return (
                <article
                  key={jobId || index}
                  className="group relative rounded-[1.75rem] border border-white/80 bg-[#F8F7F4] p-6 shadow-[0_8px_30px_rgba(40,30,28,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D8CFC6] hover:shadow-[0_18px_40px_rgba(40,30,28,0.08)]"
                >
                  {/* Card Top */}
                  <div className="mb-6 flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#281E1C] text-[#E5DAD0]">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <rect
                          x="3"
                          y="7"
                          width="18"
                          height="13"
                          rx="2"
                        />
                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M3 12h18M10 12v2h4v-2" />
                      </svg>
                    </div>

                    {jobType && (
                      <span className="rounded-full border border-[#E2D8CF] bg-[#F0EAE4] px-3 py-2 text-xs font-semibold text-[#665348]">
                        {jobType}
                      </span>
                    )}
                  </div>

                  {/* Job Title */}
                  <h3 className="text-xl font-bold leading-snug text-[#281E1C] transition-colors group-hover:text-[#796254]">
                    {title}
                  </h3>

                  {jobId && (
                    <p className="mt-2 text-xs text-[#A19A93]">
                      Job Reference: #{jobId}
                    </p>
                  )}

                  {/* Job Description */}
                  <p className="mt-4 min-h-[112px] line-clamp-4 text-sm leading-7 text-[#817A74]">
                    {description}
                  </p>

                  {/* Job Details */}
                  <div className="mt-5 space-y-4 border-t border-[#E9E4DE] pt-5">
                    {experience && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDE7E1] text-[#69574B]">
                          <span>⌛</span>
                        </div>

                        <div>
                          <p className="text-xs text-[#A19A93]">
                            Required Experience
                          </p>

                          <p className="text-sm font-semibold text-[#51433B]">
                            {experience}
                          </p>
                        </div>
                      </div>
                    )}

                    {deadline && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDE7E1] text-[#69574B]">
                          <span>▦</span>
                        </div>

                        <div>
                          <p className="text-xs text-[#A19A93]">
                            Application Deadline
                          </p>

                          <p className="text-sm font-semibold text-[#51433B]">
                            {deadline}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-6 flex items-center justify-between border-t border-[#E9E4DE] pt-5">
                    <span className="text-xs font-medium text-[#A19A93]">
                      JobNest Opportunity
                    </span>

                    <span className="text-sm font-semibold text-[#756052]">
                      Job #{jobId || index + 1}
                    </span>
                  </div>

                  {/* Learn More Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#281E1C] px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#493832]"
                  >
                    Learn More
                    <span>→</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Job Details Modal */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={closeModal}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#281E1C] px-5 py-7 text-center">
        <p className="text-sm text-[#BEB2A9]">
          © {new Date().getFullYear()} JobNest. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Page;