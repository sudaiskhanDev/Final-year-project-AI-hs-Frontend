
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

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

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
    job.required_exp,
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
    return getValue(
      category.category_name,
      category.name
    );
  }

  return getValue(job.category_name);
};

const getSubcategoryId = (job) => {
  const subcategory = job.subcategory;

  if (subcategory && typeof subcategory === "object") {
    return getValue(
      subcategory.subcategory_id,
      subcategory.id
    );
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

const getParentCategoryId = (subcategory) => {
  const parent = subcategory.category;

  if (parent && typeof parent === "object") {
    return getValue(parent.category_id, parent.id);
  }

  return getValue(subcategory.category_id, parent);
};

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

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

  // --------------------------------------------------
  // FETCH JOBS
  // --------------------------------------------------

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(JOBS_API);
      const result = await response.json();

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message || "Unable to fetch jobs."
        );
      }

      setJobs(getArray(result));
    } catch (err) {
      console.error("Jobs API Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  // --------------------------------------------------
  // FETCH CATEGORIES AND SUBCATEGORIES
  // --------------------------------------------------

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
        throw new Error("Unable to load categories.");
      }

      if (!subcategoryResponse.ok) {
        throw new Error("Unable to load subcategories.");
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

  // --------------------------------------------------
  // CATEGORY OPTIONS
  // --------------------------------------------------

  const categoryOptions = useMemo(() => {
    if (categories.length > 0) {
      return categories
        .map((category) => ({
          id: getValue(
            category.category_id,
            category.id
          ),
          name: getValue(
            category.category_name,
            category.name
          ),
        }))
        .filter((item) => item.id && item.name);
    }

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

  // --------------------------------------------------
  // SUBCATEGORY OPTIONS
  // --------------------------------------------------

  const subcategoryOptions = useMemo(() => {
    if (!selectedCategory) return [];

    const selectedCategoryData = categoryOptions.find(
      (item) => item.id === selectedCategory
    );

    const selectedCategoryName =
      selectedCategoryData?.name || "";

    const apiSubcategories = subcategories
      .filter((item) => {
        const parentId = getParentCategoryId(item);

        const parentName = getValue(
          item.category_name,
          item.category?.category_name
        );

        return (
          parentId === selectedCategory ||
          (
            selectedCategoryName &&
            parentName === selectedCategoryName
          )
        );
      })
      .map((item) => ({
        id: getValue(
          item.subcategory_id,
          item.id
        ),
        name: getValue(
          item.subcategory_name,
          item.name
        ),
      }))
      .filter((item) => item.id && item.name);

    if (apiSubcategories.length > 0) {
      return apiSubcategories;
    }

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

  // --------------------------------------------------
  // FILTER JOBS
  // --------------------------------------------------

  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const selectedCategoryData = categoryOptions.find(
      (item) => item.id === selectedCategory
    );

    const selectedSubcategoryData = subcategoryOptions.find(
      (item) => item.id === selectedSubcategory
    );

    return jobs.filter((job) => {
      const title = getJobTitle(job).toLowerCase();

      const description =
        getJobDescription(job).toLowerCase();

      const type = getJobType(job).toLowerCase();

      const categoryName =
        getCategoryName(job).toLowerCase();

      const subcategoryName =
        getSubcategoryName(job).toLowerCase();

      const categoryId = getCategoryId(job);
      const subcategoryId = getSubcategoryId(job);

      const matchesSearch =
        !query ||
        title.includes(query) ||
        description.includes(query) ||
        type.includes(query) ||
        categoryName.includes(query) ||
        subcategoryName.includes(query);

      const matchesCategory =
        !selectedCategory ||
        categoryId === selectedCategory ||
        categoryName ===
          selectedCategoryData?.name?.toLowerCase();

      const matchesSubcategory =
        !selectedSubcategory ||
        subcategoryId === selectedSubcategory ||
        subcategoryName ===
          selectedSubcategoryData?.name?.toLowerCase();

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

  // --------------------------------------------------
  // CLEAR FILTERS
  // --------------------------------------------------

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedSubcategory("");
  };

  // --------------------------------------------------
  // CLOSE MODAL
  // --------------------------------------------------

  const closeModal = useCallback(() => {
    setSelectedJob(null);
  }, []);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#F7F4F1] text-[#121212]">

      <NavBar />

      {/* COMPACT HERO SECTION */}

      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[180px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.06),transparent_65%)]"
        />

        <div className="relative mx-auto max-w-[1280px] px-5 py-8 md:py-10">
          <h1 className="text-3xl font-bold leading-tight tracking-[-0.025em] text-[#121212] md:text-4xl">
            Discover your{" "}
            <span className="text-[#C83214]">
              next opportunity.
            </span>
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[#6B7280]">
            Explore career opportunities and find the right job
            to build your future.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}

      <main className="mx-auto max-w-[1280px] px-5 pb-16">

        {/* COMPACT SEARCH AND FILTER PANEL */}

        <div className="rounded-[18px] border border-[#EFECE9] bg-white p-3 shadow-[0_6px_22px_rgba(80,20,0,0.05)] md:p-4">

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">

            {/* SEARCH */}

            <div className="relative min-w-0">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
                width="16"
                height="16"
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
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
                placeholder="Search jobs..."
                className="h-11 w-full rounded-[11px] border border-[#EAEAEA] bg-[#FAFAFA] pl-10 pr-3 text-[12px] font-medium text-[#121212] placeholder:text-[#9CA3AF] outline-none transition-all focus:border-[#C83214] focus:bg-white focus:ring-2 focus:ring-[#C83214]/10"
              />
            </div>

            {/* CATEGORY */}

            <div className="min-w-0">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedSubcategory("");
                }}
                disabled={filterLoading}
                aria-label="Filter by job category"
                className="h-11 w-full rounded-[11px] border border-[#EAEAEA] bg-[#FAFAFA] px-3 text-[12px] font-medium text-[#121212] outline-none transition-all focus:border-[#C83214] focus:bg-white disabled:opacity-50"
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

            {/* SUBCATEGORY */}

            <div className="min-w-0">
              <select
                value={selectedSubcategory}
                onChange={(e) =>
                  setSelectedSubcategory(e.target.value)
                }
                disabled={
                  !selectedCategory ||
                  filterLoading ||
                  subcategoryOptions.length === 0
                }
                aria-label="Filter by job subcategory"
                className="h-11 w-full rounded-[11px] border border-[#EAEAEA] bg-[#FAFAFA] px-3 text-[12px] font-medium text-[#121212] outline-none transition-all focus:border-[#C83214] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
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

          {/* FILTER ACTIONS */}

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#F3F3F3] pt-2.5">

            <p className="truncate text-[10px] text-[#9CA3AF]">
              {selectedCategory
                ? "Category filter active"
                : "All job categories"}
            </p>

            <div className="flex shrink-0 items-center gap-2">

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full border border-[#EAEAEA] px-3.5 py-2 text-[10px] font-semibold text-[#6B7280] transition-all hover:bg-[#F7F7F8]"
              >
                Clear Filters
              </button>

              <button
                type="button"
                onClick={fetchJobs}
                disabled={loading}
                className="rounded-full bg-[#0D0D0D] px-4 py-2 text-[10px] font-semibold text-white transition-all hover:bg-[#222] disabled:opacity-50"
              >
                {loading ? "Loading..." : "Refresh"}
              </button>

            </div>
          </div>

        </div>

        {/* AVAILABLE JOBS HEADING */}

        <div className="mb-6 mt-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

          <div>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#121212]">
              Available Jobs
            </h2>

            <p className="mt-1.5 text-[13px] text-[#6B7280]">
              Browse opportunities that match your interests and skills.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#E5E7EB] bg-white px-4 py-2 sm:self-auto">
            <span className="text-lg font-bold tabular-nums text-[#121212]">
              {loading ? "..." : filteredJobs.length}
            </span>

            <span className="text-[11px] font-medium text-[#6B7280]">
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
                className="rounded-[22px] bg-white p-6 shadow-sm"
              >
                <div className="mb-5 h-11 w-11 animate-pulse rounded-full bg-[#F3F4F6]" />

                <div className="mb-3 h-5 w-3/4 animate-pulse rounded bg-[#F3F4F6]" />

                <div className="mb-2 h-3 w-full animate-pulse rounded bg-[#F3F4F6]" />

                <div className="mb-5 h-3 w-5/6 animate-pulse rounded bg-[#F3F4F6]" />

                <div className="h-10 w-full animate-pulse rounded-full bg-[#F3F4F6]" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR STATE */}

        {!loading && error && (
          <div className="rounded-[22px] bg-white p-10 text-center shadow-sm">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-xl font-bold text-[#DC2626]">
              !
            </div>

            <h3 className="mt-4 text-lg font-bold text-[#121212]">
              Unable to Load Jobs
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-[#6B7280]">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchJobs}
              className="mt-5 rounded-full bg-[#0D0D0D] px-6 py-3 text-[12px] font-semibold text-white transition-all hover:bg-[#222]"
            >
              Try Again
            </button>

          </div>
        )}

        {/* EMPTY STATE */}

        {!loading && !error && filteredJobs.length === 0 && (
          <div className="rounded-[22px] bg-white px-6 py-14 text-center shadow-sm">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F7F8] text-2xl text-[#9CA3AF]">
              ⌕
            </div>

            <h3 className="mt-4 text-lg font-bold text-[#121212]">
              No Jobs Found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-[13px] leading-6 text-[#6B7280]">
              No jobs match your current search or category filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full border border-[#E5E7EB] px-5 py-2.5 text-[12px] font-semibold text-[#121212] transition-all hover:bg-[#F7F7F8]"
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
                  className="group flex flex-col rounded-[22px] bg-white p-6 shadow-[0_10px_30px_rgba(80,20,0,0.06)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(80,20,0,0.10)]"
                >

                  {/* CARD TOP */}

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
                        <rect
                          x="3"
                          y="7"
                          width="18"
                          height="13"
                          rx="2.5"
                        />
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

                  {/* JOB TITLE */}

                  <h3 className="text-[18px] font-bold leading-snug text-[#121212] transition-colors group-hover:text-[#C83214]">
                    {title}
                  </h3>

                  {jobId && (
                    <p className="mt-1.5 text-[11px] font-medium text-[#9CA3AF]">
                      Job Reference: #{jobId}
                    </p>
                  )}

                  {/* CATEGORY BADGES */}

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

                  {/* DESCRIPTION */}

                  <p className="mt-4 min-h-[84px] line-clamp-3 text-[13px] leading-6 text-[#6B7280]">
                    {description}
                  </p>

                  {/* JOB DETAILS */}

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

                  {/* CARD FOOTER */}

                  <div className="mt-5 flex items-center justify-between border-t border-[#F3F4F6] pt-4">

                    <span className="text-[11px] font-medium text-[#9CA3AF]">
                      JobNest Opportunity
                    </span>

                    <span className="text-[11px] font-semibold text-[#6B7280]">
                      #{jobId || index + 1}
                    </span>

                  </div>

                  {/* LEARN MORE */}

                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-5 py-3 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)] transition-all hover:-translate-y-0.5 hover:bg-[#222] focus:outline-none focus:ring-2 focus:ring-[#C83214]/40 focus:ring-offset-2"
                  >
                    Learn More
                    <span aria-hidden="true">→</span>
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

      <footer className="border-t border-[#E5E7EB] bg-white px-5 py-6 text-center">
        <p className="text-[12px] text-[#9CA3AF]">
          © {new Date().getFullYear()} JobNest. All rights reserved.
        </p>
      </footer>

    </div>
  );
};

export default Page;
