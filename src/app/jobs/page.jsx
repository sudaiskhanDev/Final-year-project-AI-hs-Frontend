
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
const CATEGORIES_API = `${API_BASE_URL}/api/job-categories/`;
const SUBCATEGORIES_API = `${API_BASE_URL}/api/job-subcategories/`;

const getValue = (...values) => {
  const value = values.find(
    (item) =>
      item !== undefined &&
      item !== null &&
      String(item).trim() !== ""
  );

  return value === undefined ? "" : String(value);
};

const getArray = (result) => {
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result)) return result;
  return [];
};

const getJobTitle = (job) =>
  getValue(job.job_title, job.title, job.name) || "Untitled Position";

const getJobDescription = (job) =>
  getValue(
    job.job_description,
    job.description,
    job.job_summary
  ) || "No description available.";

const getJobId = (job) => getValue(job.job_id, job.id);

const getExperience = (job) =>
  getValue(
    job.required_exp,
    job.required_experience,
    job.experience_required
  );

const getDeadline = (job) =>
  getValue(job.due_date, job.application_deadline, job.deadline);

const getJobType = (job) =>
  getValue(job.employment_type, job.job_type);

const getCategoryId = (job) => {
  const category = job.category;

  if (category && typeof category === "object") {
    return getValue(category.category_id, category.id);
  }

  return getValue(job.category_id, category);
};

const getCategoryName = (job) => {
  const category = job.category;

  if (category && typeof category === "object") {
    return getValue(category.category_name, category.name);
  }

  return getValue(job.category_name);
};

const getSubcategoryId = (job) => {
  const subcategory = job.subcategory;

  if (subcategory && typeof subcategory === "object") {
    return getValue(subcategory.subcategory_id, subcategory.id);
  }

  return getValue(job.subcategory_id, subcategory);
};

const getSubcategoryName = (job) => {
  const subcategory = job.subcategory;

  if (subcategory && typeof subcategory === "object") {
    return getValue(
      subcategory.subcategory_name,
      subcategory.name
    );
  }

  return getValue(job.subcategory_name);
};

const Page = () => {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  // Fetch all jobs
  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(JOBS_API);
      const result = await response.json();

      if (!response.ok || result?.success === false) {
        throw new Error(result?.message || "Unable to fetch jobs.");
      }

      setJobs(getArray(result));
    } catch (err) {
      console.error("Jobs API Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch categories and subcategories
  const fetchMasterData = useCallback(async () => {
    try {
      setFilterLoading(true);

      const [categoryResponse, subcategoryResponse] =
        await Promise.all([
          fetch(CATEGORIES_API),
          fetch(SUBCATEGORIES_API),
        ]);

      const categoryResult = await categoryResponse.json();
      const subcategoryResult = await subcategoryResponse.json();

      if (!categoryResponse.ok) {
        throw new Error("Unable to load job categories.");
      }

      if (!subcategoryResponse.ok) {
        throw new Error("Unable to load job subcategories.");
      }

      setCategories(getArray(categoryResult));
      setSubcategories(getArray(subcategoryResult));
    } catch (err) {
      console.error("Master Data Error:", err);
    } finally {
      setFilterLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
    fetchMasterData();
  }, [fetchJobs, fetchMasterData]);

  // Category dropdown options
  const categoryOptions = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((category) => ({
        id: getValue(category.category_id, category.id),
        name: getValue(
          category.category_name,
          category.name
        ),
      })).filter((item) => item.name);
    }

    // Fallback: derive categories from available jobs
    const unique = new Map();

    jobs.forEach((job) => {
      const id = getCategoryId(job);
      const name = getCategoryName(job);

      if (name) {
        unique.set(id || name, {
          id: id || name,
          name,
        });
      }
    });

    return Array.from(unique.values());
  }, [categories, jobs]);

  // Subcategories depend on selected category
  const subcategoryOptions = useMemo(() => {
    if (!selectedCategory) return [];

    const category = categoryOptions.find(
      (item) => item.id === selectedCategory
    );

    const selectedCategoryName = category?.name || "";

    const fromAPI = subcategories
      .filter((item) => {
        const parentId = getValue(
          item.category,
          item.category_id,
          item.category?.category_id
        );

        return (
          parentId === selectedCategory ||
          (
            selectedCategoryName &&
            getValue(
              item.category_name,
              item.category?.category_name
            ) === selectedCategoryName
          )
        );
      })
      .map((item) => ({
        id: getValue(item.subcategory_id, item.id),
        name: getValue(
          item.subcategory_name,
          item.name
        ),
      }))
      .filter((item) => item.name);

    if (fromAPI.length > 0) return fromAPI;

    // Fallback: derive subcategories from jobs
    const unique = new Map();

    jobs.forEach((job) => {
      const jobCategoryId = getCategoryId(job);
      const jobCategoryName = getCategoryName(job);

      const matchesCategory =
        jobCategoryId === selectedCategory ||
        (
          selectedCategoryName &&
          jobCategoryName === selectedCategoryName
        );

      if (matchesCategory) {
        const id = getSubcategoryId(job);
        const name = getSubcategoryName(job);

        if (name) {
          unique.set(id || name, {
            id: id || name,
            name,
          });
        }
      }
    });

    return Array.from(unique.values());
  }, [
    selectedCategory,
    categoryOptions,
    subcategories,
    jobs,
  ]);

  // Filter jobs
  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return jobs.filter((job) => {
      const title = getJobTitle(job).toLowerCase();
      const description = getJobDescription(job).toLowerCase();
      const type = getJobType(job).toLowerCase();

      const categoryName = getCategoryName(job).toLowerCase();
      const subcategoryName = getSubcategoryName(job).toLowerCase();

      const categoryId = getCategoryId(job);
      const subcategoryId = getSubcategoryId(job);

      const matchesSearch =
        !query ||
        title.includes(query) ||
        description.includes(query) ||
        type.includes(query) ||
        categoryName.includes(query) ||
        subcategoryName.includes(query);

      const selectedCategoryData = categoryOptions.find(
        (item) => item.id === selectedCategory
      );

      const matchesCategory =
        !selectedCategory ||
        categoryId === selectedCategory ||
        categoryName === selectedCategoryData?.name;

      const matchesSubcategory =
        !selectedSubcategory ||
        subcategoryId === selectedSubcategory ||
        subcategoryName ===
          subcategoryOptions.find(
            (item) => item.id === selectedSubcategory
          )?.name;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesSubcategory
      );
    });
  }, [
    jobs,
    searchTerm,
    selectedCategory,
    selectedSubcategory,
    categoryOptions,
    subcategoryOptions,
  ]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedSubcategory("");
  };

  const closeModal = useCallback(() => {
    setSelectedJob(null);
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F4F1] text-[#121212]">
      <NavBar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.08),transparent_62%)]"
        />

        <div className="relative mx-auto max-w-[1280px] px-5 py-16 md:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
              Career Opportunities
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-[#121212] md:text-[56px]">
              Discover your
              <span className="block text-[#C83214]">
                next opportunity.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-[15px] leading-8 text-[#6B7280] md:text-base">
              Explore exciting career opportunities, discover new
              possibilities and find the right job to build your future.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-8">
              <div>
                <p className="text-[32px] font-bold tabular-nums leading-none">
                  {jobs.length}
                </p>
                <p className="mt-2 text-[12px] font-medium text-[#6B7280]">
                  Available Jobs
                </p>
              </div>

              <div className="h-10 w-px bg-[#E5E7EB]" />

              <div>
                <p className="text-[32px] font-bold leading-none">
                  JobNest
                </p>
                <p className="mt-2 text-[12px] font-medium text-[#6B7280]">
                  Your Career Partner
                </p>
              </div>

              <div className="hidden h-10 w-px bg-[#E5E7EB] sm:block" />

              <div className="hidden sm:block">
                <p className="text-[32px] font-bold leading-none">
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

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1280px] px-5 pb-20">

        {/* SEARCH AND FILTER PANEL */}
        <div className="relative -mt-6 rounded-[24px] bg-white p-5 shadow-[0_12px_32px_rgba(80,20,0,0.08)]">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#121212]">
              Find Your Perfect Job
            </h2>
            <p className="mt-1 text-[13px] text-[#9CA3AF]">
              Search and filter opportunities by your preferred category.
            </p>
          </div>

          {/* Search */}
          <div className="relative">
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
              placeholder="Search by job title, description, type or category..."
              className="w-full rounded-[14px] border border-transparent bg-[#F7F7F8] py-3.5 pl-11 pr-4 text-[14px] font-medium text-[#121212] placeholder:text-[#9CA3AF] transition-all hover:border-[#E5E7EB] focus:border-[#C83214] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C83214]/15"
            />
          </div>

          {/* Category Filters */}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Job Category
              </label>

              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedSubcategory("");
                }}
                className="w-full rounded-[14px] border border-[#E5E7EB] bg-[#F7F7F8] px-4 py-3.5 text-[13px] font-medium text-[#121212] outline-none transition-all focus:border-[#C83214] focus:bg-white"
              >
                <option value="">
                  All Categories
                </option>

                {categoryOptions.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Job Subcategory
              </label>

              <select
                value={selectedSubcategory}
                onChange={(e) =>
                  setSelectedSubcategory(e.target.value)
                }
                disabled={!selectedCategory || filterLoading}
                className="w-full rounded-[14px] border border-[#E5E7EB] bg-[#F7F7F8] px-4 py-3.5 text-[13px] font-medium text-[#121212] outline-none transition-all focus:border-[#C83214] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">
                  All Subcategories
                </option>

                {subcategoryOptions.map((subcategory) => (
                  <option
                    key={subcategory.id}
                    value={subcategory.id}
                  >
                    {subcategory.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Filter Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3F4F6] pt-4">

            <p className="text-[12px] text-[#9CA3AF]">
              {selectedCategory || selectedSubcategory
                ? "Category filters are active."
                : "Showing jobs from all categories."}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full border border-[#E5E7EB] px-5 py-2.5 text-[12px] font-semibold text-[#6B7280] transition-all hover:bg-[#F7F7F8]"
              >
                Clear Filters
              </button>

              <button
                type="button"
                onClick={fetchJobs}
                disabled={loading}
                className="rounded-full bg-[#0D0D0D] px-5 py-2.5 text-[12px] font-semibold text-white transition-all hover:bg-[#222] disabled:opacity-50"
              >
                {loading ? "Loading..." : "Refresh Jobs"}
              </button>
            </div>
          </div>
        </div>

        {/* SECTION HEADING */}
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

        {/* LOADING STATE */}
        {loading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-[24px] bg-white p-6 shadow-sm"
              >
                <div className="mb-5 h-11 w-11 animate-pulse rounded-full bg-[#F3F4F6]" />
                <div className="mb-3 h-5 w-3/4 animate-pulse rounded bg-[#F3F4F6]" />
                <div className="mb-5 h-3 w-full animate-pulse rounded bg-[#F3F4F6]" />
                <div className="h-10 w-full animate-pulse rounded-full bg-[#F3F4F6]" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR STATE */}
        {!loading && error && (
          <div className="rounded-[24px] bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-bold">
              Unable to Load Jobs
            </h3>

            <p className="mt-2 text-sm text-[#6B7280]">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchJobs}
              className="mt-6 rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px] font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredJobs.length === 0 && (
          <div className="rounded-[24px] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F7F8] text-3xl text-[#9CA3AF]">
              ⌕
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#121212]">
              No Jobs Found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6B7280]">
              No jobs match your current search or category filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-full border border-[#E5E7EB] px-6 py-3 text-[13px] font-semibold text-[#121212] hover:bg-[#F7F7F8]"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* JOBS GRID */}
        {!loading && !error && filteredJobs.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job, index) => {
              const jobId = getJobId(job);
              const title = getJobTitle(job);
              const description = getJobDescription(job);
              const experience = getExperience(job);
              const deadline = getDeadline(job);
              const jobType = getJobType(job);
              const categoryName = getCategoryName(job);
              const subcategoryName = getSubcategoryName(job);

              return (
                <article
                  key={jobId || index}
                  className="group flex flex-col rounded-[24px] bg-white p-6 shadow-[0_12px_32px_rgba(80,20,0,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(80,20,0,0.12)]"
                >
                  {/* Card Top */}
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
                      <span className="rounded-full bg-[#FEF2F2] px-3 py-1.5 text-[11px] font-semibold text-[#C83214]">
                        {jobType}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-[18px] font-bold leading-snug text-[#121212] transition-colors group-hover:text-[#C83214]">
                    {title}
                  </h3>

                  {jobId && (
                    <p className="mt-1.5 text-[11px] font-medium text-[#9CA3AF]">
                      Job Reference: #{jobId}
                    </p>
                  )}

                  {/* Category Badges */}
                  {(categoryName || subcategoryName) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {categoryName && (
                        <span className="rounded-full bg-[#F7F4F1] px-3 py-1.5 text-[10px] font-semibold text-[#6B7280]">
                          {categoryName}
                        </span>
                      )}

                      {subcategoryName && (
                        <span className="rounded-full bg-[#FEF2F2] px-3 py-1.5 text-[10px] font-semibold text-[#C83214]">
                          {subcategoryName}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Description */}
                  <p className="mt-4 min-h-[84px] line-clamp-3 text-[13px] leading-6 text-[#6B7280]">
                    {description}
                  </p>

                  {/* Details */}
                  <div className="mt-4 space-y-2.5 border-t border-[#F3F4F6] pt-4">
                    {experience && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F7F8] text-[13px]">
                          ⌛
                        </div>
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                            Experience
                          </p>
                          <p className="text-[12px] font-semibold text-[#121212]">
                            {experience}
                          </p>
                        </div>
                      </div>
                    )}

                    {deadline && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F7F8] text-[13px]">
                          ▦
                        </div>
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                            Deadline
                          </p>
                          <p className="text-[12px] font-semibold text-[#121212]">
                            {deadline}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-5 flex items-center justify-between border-t border-[#F3F4F6] pt-4">
                    <span className="text-[11px] font-medium text-[#9CA3AF]">
                      JobNest Opportunity
                    </span>
                    <span className="text-[11px] font-semibold text-[#6B7280]">
                      #{jobId || index + 1}
                    </span>
                  </div>

                  {/* Details Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-5 py-3 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)] transition-all hover:-translate-y-0.5 hover:bg-[#222] focus:outline-none focus:ring-2 focus:ring-[#C83214]/40 focus:ring-offset-2"
                  >
                    Learn More <span aria-hidden="true">→</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* JOB DETAILS MODAL */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={closeModal}
        />
      )}

      {/* FOOTER */}
      <footer className="border-t border-[#E5E7EB] bg-white px-5 py-7 text-center">
        <p className="text-[12px] text-[#9CA3AF]">
          © {new Date().getFullYear()} JobNest. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Page;
