
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import NavBar from "@/components/Landing Page/NavBar";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const JOBS_API = `${API_BASE_URL}/api/jobs/`;

const getValue = (...values) => {
  const value = values.find(
    (item) => item !== undefined && item !== null && String(item).trim() !== ""
  );

  return value === undefined ? "" : String(value);
};

const getJobTitle = (job) =>
  getValue(job.job_title, job.title, job.name) || "Untitled Position";

const getJobDescription = (job) =>
  getValue(job.job_description, job.description, job.job_summary) ||
  "No description available.";

const getJobId = (job) => getValue(job.job_id, job.id);

const getExperience = (job) =>
  getValue(job.required_experience, job.experience_required);

const getDeadline = (job) =>
  getValue(job.due_date, job.application_deadline, job.deadline);

const getMinimumScore = (job) =>
  getValue(job.minimum_score, job.min_score);

const getJobType = (job) =>
  getValue(job.employment_type, job.job_type);

const Page = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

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

        <div className="absolute top-0 right-0 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-violet-400/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-5 py-16 md:py-20">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 text-blue-200 text-xs font-semibold tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              CAREER OPPORTUNITIES
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              Discover Your
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-violet-300">
                Next Opportunity
              </span>
            </h1>

            <p className="mt-6 text-slate-300 text-base md:text-lg leading-8 max-w-2xl">
              Explore exciting career opportunities, discover new
              possibilities and find the right job to build your future.
            </p>

            <div className="flex flex-wrap gap-8 mt-9">

              <div>
                <h3 className="text-3xl font-bold text-white">
                  {jobs.length}
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  Available Jobs
                </p>
              </div>

              <div className="h-12 w-px bg-white/20" />

              <div>
                <h3 className="text-3xl font-bold text-white">
                  JobNest
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  Your Career Partner
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-5 pb-20">

        {/* Search Panel */}
        <div className="relative -mt-8 bg-white rounded-2xl border border-slate-200 shadow-lg shadow-slate-900/5 p-5 md:p-6">

          <div className="flex flex-col md:flex-row gap-4">

            <div className="flex-1 relative">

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
                className="w-full pl-12 pr-5 py-4 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <button
              onClick={fetchJobs}
              disabled={loading}
              className="px-7 py-4 rounded-xl bg-[#1E3A8A] text-white font-semibold text-sm hover:bg-blue-800 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh Jobs"}
            </button>

          </div>
        </div>

        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-14 mb-8">

          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-blue-600 mb-2">
              Find Your Career
            </p>

            <h2 className="text-3xl font-bold text-slate-900">
              Explore Available Jobs
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              Browse opportunities that match your interests and skills.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3">
            <span className="text-2xl font-bold text-blue-700">
              {loading ? "..." : filteredJobs.length}
            </span>

            <span className="text-sm text-blue-700 ml-2">
              Jobs Found
            </span>
          </div>

        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl border border-slate-200 p-6"
              >
                <div className="h-12 w-12 rounded-xl bg-slate-100 mb-5" />
                <div className="h-5 w-3/4 rounded bg-slate-100 mb-4" />
                <div className="h-3 w-full rounded bg-slate-100 mb-3" />
                <div className="h-3 w-5/6 rounded bg-slate-100 mb-8" />
                <div className="h-10 w-full rounded-lg bg-slate-100" />
              </div>
            ))}

          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-white border border-red-200 rounded-2xl p-10 text-center">

            <div className="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center text-red-600 text-2xl">
              !
            </div>

            <h3 className="text-xl font-bold text-slate-800 mt-5">
              Unable to Load Jobs
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              {error}
            </p>

            <button
              onClick={fetchJobs}
              className="mt-6 px-6 py-3 bg-blue-700 text-white rounded-xl hover:bg-blue-800"
            >
              Try Again
            </button>

          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredJobs.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl py-16 px-6 text-center">

            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-3xl">
              <span>⌕</span>
            </div>

            <h3 className="text-xl font-bold text-slate-800 mt-5">
              No Jobs Found
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              {searchTerm
                ? "Try another keyword to find matching opportunities."
                : "There are currently no available jobs."}
            </p>

            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="mt-5 text-blue-700 font-semibold hover:text-blue-900"
              >
                Clear Search
              </button>
            )}

          </div>
        )}

        {/* Jobs Grid */}
        {!loading && !error && filteredJobs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {filteredJobs.map((job, index) => {

              const jobId = getJobId(job);
              const title = getJobTitle(job);
              const description = getJobDescription(job);
              const experience = getExperience(job);
              const deadline = getDeadline(job);
              const minimumScore = getMinimumScore(job);
              const jobType = getJobType(job);

              return (
                <article
                  key={jobId || index}
                  className="group relative bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-blue-200"
                >

                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3 mb-6">

                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white">

                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <rect x="3" y="7" width="18" height="13" rx="2" />
                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M3 12h18M10 12v2h4v-2" />
                      </svg>

                    </div>

                    {jobType && (
                      <span className="px-3 py-2 bg-blue-50 text-blue-700 border border-blue-100 rounded-full text-xs font-semibold">
                        {jobType}
                      </span>
                    )}

                  </div>

                  {/* Job Title */}
                  <h3 className="text-xl font-bold text-slate-900 leading-snug group-hover:text-blue-700">
                    {title}
                  </h3>

                  {jobId && (
                    <p className="text-xs text-slate-400 mt-2">
                      Job Reference: #{jobId}
                    </p>
                  )}

                  {/* Job Description */}
                  <p className="text-sm text-slate-500 leading-7 mt-4 line-clamp-4 min-h-[112px]">
                    {description}
                  </p>

                  {/* Job Details */}
                  <div className="border-t border-slate-100 mt-5 pt-5 space-y-4">

                    {experience && (
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-blue-50 text-blue-700">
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
                        <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-violet-50 text-violet-700">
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

                    {minimumScore !== "" && (
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                          <span>◎</span>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Minimum Score
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {minimumScore}
                          </p>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Card Footer */}
                  <div className="border-t border-slate-100 mt-6 pt-5 flex items-center justify-between">

                    <span className="text-xs text-slate-400 font-medium">
                      JobNest Opportunity
                    </span>

                    <span className="text-sm font-semibold text-blue-700">
                      Job #{jobId || index + 1}
                    </span>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-[#101A38] py-7 px-5 text-center">
        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()} JobNest. All rights reserved.
        </p>
      </footer>

    </div>
  );
};

export default Page;
