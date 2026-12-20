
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
    <div className="min-h-screen bg-[#F4F6FB] text-slate-900">
      {/* Navigation Bar */}
      <NavBar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#101A38] via-[#172B55] to-[#243B75]">
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-violet-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 md:py-20">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-blue-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              CAREER OPPORTUNITIES
            </div>

            <h1 className="text-4xl font-bold leading-tight text-white md:text-6xl">
              Discover Your
              <span className="block bg-gradient-to-r from-blue-300 to-violet-300 bg-clip-text text-transparent">
                Next Opportunity
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
              Explore exciting career opportunities, discover new
              possibilities and find the right job to build your future.
            </p>

            <div className="mt-9 flex flex-wrap gap-8">
              <div>
                <h3 className="text-3xl font-bold text-white">
                  {jobs.length}
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Available Jobs
                </p>
              </div>

              <div className="h-12 w-px bg-white/20" />

              <div>
                <h3 className="text-3xl font-bold text-white">
                  JobNest
                </h3>
                <p className="mt-1 text-sm text-slate-300">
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
        <div className="relative -mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/5 md:p-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <button
              type="button"
              onClick={fetchJobs}
              disabled={loading}
              className="rounded-xl bg-[#1E3A8A] px-7 py-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh Jobs"}
            </button>
          </div>
        </div>

        {/* Section Heading */}
        <div className="mb-8 mt-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-600">
              Find Your Career
            </p>

            <h2 className="text-3xl font-bold text-slate-900">
              Explore Available Jobs
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Browse opportunities that match your interests and skills.
            </p>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50 px-5 py-3">
            <span className="text-2xl font-bold text-blue-700">
              {loading ? "..." : filteredJobs.length}
            </span>

            <span className="ml-2 text-sm text-blue-700">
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
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="mb-5 h-12 w-12 rounded-xl bg-slate-100" />
                <div className="mb-4 h-5 w-3/4 rounded bg-slate-100" />
                <div className="mb-3 h-3 w-full rounded bg-slate-100" />
                <div className="mb-8 h-3 w-5/6 rounded bg-slate-100" />
                <div className="h-10 w-full rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              !
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-800">
              Unable to Load Jobs
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchJobs}
              className="mt-6 rounded-xl bg-blue-700 px-6 py-3 text-white hover:bg-blue-800"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredJobs.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl text-blue-600">
              <span>⌕</span>
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-800">
              No Jobs Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {searchTerm
                ? "Try another keyword to find matching opportunities."
                : "There are currently no available jobs."}
            </p>

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="mt-5 font-semibold text-blue-700 hover:text-blue-900"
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
                  className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-blue-200 hover:shadow-lg"
                >
                  {/* Card Top */}
                  <div className="mb-6 flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white">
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
                      <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                        {jobType}
                      </span>
                    )}
                  </div>

                  {/* Job Title */}
                  <h3 className="text-xl font-bold leading-snug text-slate-900 group-hover:text-blue-700">
                    {title}
                  </h3>

                  {jobId && (
                    <p className="mt-2 text-xs text-slate-400">
                      Job Reference: #{jobId}
                    </p>
                  )}

                  {/* Job Description */}
                  <p className="mt-4 min-h-[112px] line-clamp-4 text-sm leading-7 text-slate-500">
                    {description}
                  </p>

                  {/* Job Details */}
                  <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                    {experience && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          <span>⌛</span>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Required Experience
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {experience}
                          </p>
                        </div>
                      </div>
                    )}

                    {deadline && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
                          <span>▦</span>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Application Deadline
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {deadline}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                    <span className="text-xs font-medium text-slate-400">
                      JobNest Opportunity
                    </span>

                    <span className="text-sm font-semibold text-blue-700">
                      Job #{jobId || index + 1}
                    </span>
                  </div>

                  {/* Learn More Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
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
      <footer className="bg-[#101A38] px-5 py-7 text-center">
        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()} JobNest. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Page;
