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

const getJobId = (job) => getValue(job.job_id, job.id);

const getExperience = (job) =>
  getValue(job.required_experience, job.experience_required);

const getDeadline = (job) =>
  getValue(job.due_date, job.application_deadline, job.deadline);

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

      const response = await fetch(JOBS_API, { method: "GET" });
      const result = await response.json();

      if (!response.ok || result?.success === false) {
        throw new Error(result?.message || "Unable to fetch jobs.");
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

  const closeModal = useCallback(() => {
    setSelectedJob(null);
  }, []);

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
    <div className="min-h-screen bg-[#F7F4F1] text-[#121212]">

      {/* Navigation Bar */}
      <NavBar />

      {/* ==========================================================
          HERO SECTION — Light, clean, crimson accents
      ========================================================== */}
      <section className="relative overflow-hidden">

        {/* Subtle top crimson ambient glow (same as Hero/Login/Register) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.08),transparent_62%)]"
        />

        <div className="relative mx-auto max-w-[1280px] px-5 py-16 md:py-20">
          <div className="max-w-3xl">

            {/* Eyebrow pill */}
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
              Career Opportunities
            </span>

            {/* Heading */}
            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-[#121212] md:text-[56px]">
              Discover your
              <span className="block text-[#C83214]">
                next opportunity.
              </span>
            </h1>

            {/* Subtext */}
            <p className="mt-6 max-w-2xl text-[15px] leading-8 text-[#6B7280] md:text-base">
              Explore exciting career opportunities, discover new
              possibilities and find the right job to build your future.
            </p>

            {/* Stats strip */}
            <div className="mt-10 flex flex-wrap items-center gap-8">

              <div>
                <p className="text-[32px] font-bold tabular-nums leading-none text-[#121212]">
                  {jobs.length}
                </p>
                <p className="mt-2 text-[12px] font-medium text-[#6B7280]">
                  Available Jobs
                </p>
              </div>

              <div className="h-10 w-px bg-[#E5E7EB]" />

              <div>
                <p className="text-[32px] font-bold leading-none text-[#121212]">
                  JobNest
                </p>
                <p className="mt-2 text-[12px] font-medium text-[#6B7280]">
                  Your Career Partner
                </p>
              </div>

              <div className="hidden h-10 w-px bg-[#E5E7EB] sm:block" />

              <div className="hidden sm:block">
                <p className="text-[32px] font-bold tabular-nums leading-none text-[#121212]">
                  3.4<span className="text-[#C83214]">x</span>
                </p>
                <p className="mt-2 text-[12px] font-medium text-[#6B7280]">
                  Faster shortlist
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================
          MAIN CONTENT
      ========================================================== */}
      <main className="mx-auto max-w-[1280px] px-5 pb-20">

        {/* Search Panel — white floating card */}
        <div className="relative -mt-6 rounded-[24px] bg-white p-4 shadow-[0_12px_32px_rgba(80,20,0,0.08)] md:p-5">
          <div className="flex flex-col gap-3 md:flex-row">

            {/* Search input */}
            <div className="relative flex-1">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by job title, description or type..."
                className="
                  w-full rounded-[14px] border border-transparent bg-[#F7F7F8]
                  py-3.5 pl-11 pr-4 text-[14px] font-medium text-[#121212]
                  placeholder:text-[#9CA3AF]
                  transition-all duration-200
                  hover:border-[#E5E7EB]
                  focus:border-[#C83214] focus:bg-white focus:outline-none
                  focus:ring-2 focus:ring-[#C83214]/15
                "
              />
            </div>

            {/* Refresh button */}
            <button
              type="button"
              onClick={fetchJobs}
              disabled={loading}
              className="
                inline-flex items-center justify-center gap-2
                rounded-[14px] bg-[#0D0D0D] px-6 py-3.5 text-[13px]
                font-semibold text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                transition-all duration-200
                hover:bg-[#222] hover:-translate-y-0.5
                disabled:cursor-not-allowed disabled:opacity-60
                disabled:hover:translate-y-0
              "
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Loading...
                </>
              ) : (
                <>
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                    <path d="M21 3v5h-5" />
                  </svg>
                  Refresh Jobs
                </>
              )}
            </button>
          </div>
        </div>

        {/* Section Heading */}
        <div className="mb-8 mt-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C83214]">
              Find Your Career
            </p>

            <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#121212]">
              Explore Available Jobs
            </h2>

            <p className="mt-2 text-[14px] text-[#6B7280]">
              Browse opportunities that match your interests and skills.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 shadow-sm sm:self-auto">
            <span className="text-[24px] font-bold tabular-nums text-[#121212]">
              {loading ? "..." : filteredJobs.length}
            </span>
            <span className="text-[12px] font-medium text-[#6B7280]">
              Jobs Found
            </span>
          </div>
        </div>

        {/* ==========================================================
            LOADING STATE — Skeleton cards
        ========================================================== */}
        {loading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-[24px] bg-white p-6 shadow-[0_12px_32px_rgba(80,20,0,0.08)]"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div className="h-11 w-11 animate-pulse rounded-full bg-[#F3F4F6]" />
                  <div className="h-6 w-20 animate-pulse rounded-full bg-[#F3F4F6]" />
                </div>

                <div className="mb-3 h-5 w-3/4 animate-pulse rounded bg-[#F3F4F6]" />
                <div className="mb-1.5 h-3 w-1/3 animate-pulse rounded bg-[#F3F4F6]" />

                <div className="mt-5 mb-2 h-3 w-full animate-pulse rounded bg-[#F3F4F6]" />
                <div className="mb-2 h-3 w-5/6 animate-pulse rounded bg-[#F3F4F6]" />
                <div className="mb-5 h-3 w-4/6 animate-pulse rounded bg-[#F3F4F6]" />

                <div className="mb-4 h-10 w-full animate-pulse rounded-[14px] bg-[#F3F4F6]" />
                <div className="h-10 w-full animate-pulse rounded-full bg-[#F3F4F6]" />
              </div>
            ))}
          </div>
        )}

        {/* ==========================================================
            ERROR STATE
        ========================================================== */}
        {!loading && error && (
          <div className="rounded-[24px] bg-white p-10 text-center shadow-[0_12px_32px_rgba(80,20,0,0.08)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2] text-2xl font-bold text-[#DC2626]">
              !
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#121212]">
              Unable to Load Jobs
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6B7280]">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchJobs}
              className="
                mt-6 inline-flex items-center gap-2 rounded-full
                bg-[#0D0D0D] px-6 py-3 text-[13px] font-semibold text-white
                shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                transition-all duration-200
                hover:bg-[#222] hover:-translate-y-0.5
              "
            >
              Try Again <span aria-hidden="true">→</span>
            </button>
          </div>
        )}

        {/* ==========================================================
            EMPTY STATE
        ========================================================== */}
        {!loading && !error && filteredJobs.length === 0 && (
          <div className="rounded-[24px] bg-white px-6 py-16 text-center shadow-[0_12px_32px_rgba(80,20,0,0.08)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F7F8] text-3xl text-[#9CA3AF]">
              ⌕
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#121212]">
              No Jobs Found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6B7280]">
              {searchTerm
                ? "Try another keyword to find matching opportunities."
                : "There are currently no available jobs."}
            </p>

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="
                  mt-6 inline-flex items-center gap-2 rounded-full
                  border border-[#E5E7EB] bg-white px-6 py-3 text-[13px]
                  font-medium text-[#121212] shadow-sm
                  transition-all duration-200 hover:bg-[#F7F7F8]
                "
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* ==========================================================
            JOBS GRID
        ========================================================== */}
        {!loading && !error && filteredJobs.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                  className="
                    group flex flex-col rounded-[24px] bg-white p-6
                    shadow-[0_12px_32px_rgba(80,20,0,0.08)]
                    transition-all duration-200
                    hover:-translate-y-1
                    hover:shadow-[0_18px_40px_rgba(80,20,0,0.12)]
                  "
                >

                  {/* Card Top: Icon + Type pill */}
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0D0D0D] text-white">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="7" width="18" height="13" rx="2.5" />
                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M3 12h18M10 12v2h4v-2" />
                      </svg>
                    </div>

                    {jobType && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] px-3 py-1.5 text-[11px] font-semibold text-[#C83214]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                        {jobType}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-[18px] font-bold leading-snug tracking-[-0.01em] text-[#121212] transition-colors group-hover:text-[#C83214]">
                    {title}
                  </h3>

                  {jobId && (
                    <p className="mt-1.5 text-[11px] font-medium text-[#9CA3AF]">
                      Job Reference: #{jobId}
                    </p>
                  )}

                  {/* Description */}
                  <p className="mt-4 min-h-[84px] line-clamp-3 text-[13px] leading-6 text-[#6B7280]">
                    {description}
                  </p>

                  {/* Details */}
                  <div className="mt-4 space-y-2.5 border-t border-[#F3F4F6] pt-4">
                    {experience && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F7F8] text-[13px] text-[#121212]">
                          ⌛
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                            Experience
                          </p>
                          <p className="truncate text-[12px] font-semibold text-[#121212]">
                            {experience}
                          </p>
                        </div>
                      </div>
                    )}

                    {deadline && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F7F8] text-[13px] text-[#121212]">
                          ▦
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                            Deadline
                          </p>
                          <p className="truncate text-[12px] font-semibold text-[#121212]">
                            {deadline}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer metadata */}
                  <div className="mt-5 flex items-center justify-between border-t border-[#F3F4F6] pt-4">
                    <span className="text-[11px] font-medium text-[#9CA3AF]">
                      JobNest Opportunity
                    </span>
                    <span className="text-[11px] font-semibold tabular-nums text-[#6B7280]">
                      #{jobId || index + 1}
                    </span>
                  </div>

                  {/* Learn More CTA */}
                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="
                      mt-5 inline-flex w-full items-center justify-center gap-2
                      rounded-full bg-[#0D0D0D] px-5 py-3 text-[13px]
                      font-semibold text-white
                      shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                      transition-all duration-200
                      hover:bg-[#222] hover:-translate-y-0.5
                      focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
                      focus:ring-offset-2
                    "
                  >
                    Learn More <span aria-hidden="true">→</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Job Details Modal */}
      {selectedJob && (
        <JobDetailsModal job={selectedJob} onClose={closeModal} />
      )}

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] bg-white px-5 py-7 text-center">
        <p className="text-[12px] text-[#9CA3AF]">
          © {new Date().getFullYear()} JobNest. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Page;