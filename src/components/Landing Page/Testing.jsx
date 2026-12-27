
"use client";

import React, { useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Testing() {
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [error, setError] = useState("");

  const handleTestAPI = async () => {
    setLoading(true);
    setError("");
    setResponseData(null);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error("Access token not found. Please login first.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/recommendations/test-data/`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.detail ||
            `API request failed (${response.status})`
        );
      }

      if (!result?.success) {
        throw new Error(
          result?.message || "Unable to fetch recommendation data."
        );
      }

      setResponseData(result.data);
    } catch (err) {
      console.error("Recommendation API Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const candidate = responseData?.candidate;
  const jobs = responseData?.jobs || [];
  const matchingResults = responseData?.matching_results || [];
  const recommendedJobs = responseData?.recommended_jobs || [];

  const minimumMatchScore = responseData?.minimum_match_score;

  const minimumScoreLabel =
    minimumMatchScore !== null &&
    minimumMatchScore !== undefined
      ? `${minimumMatchScore}%`
      : "Not provided";

  const jobsMap = new Map(
    jobs.map((job) => [String(job.job_id), job])
  );

  return (
    <section className="min-h-screen w-full bg-[#f5f5f3] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
              JobNest / Recommendation Engine
            </p>

            <h1 className="text-3xl font-semibold tracking-tight text-[#202020] sm:text-4xl">
              Job Matching Dashboard
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">
              Candidate profile analysis, hybrid job matching, and
              personalized job recommendations.
            </p>
          </div>

          <button
            onClick={handleTestAPI}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#202020] px-7 py-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Fetching Results...
              </>
            ) : (
              <>
                <span>↻</span>
                {responseData ? "Refresh Analysis" : "Run Matching Test"}
              </>
            )}
          </button>
        </div>

        {/* API Error */}
        {error && (
          <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-semibold text-red-700">
              API Request Failed
            </p>
            <p className="mt-2 text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Initial State */}
        {!responseData && !loading && !error && (
          <div className="rounded-3xl border border-gray-200 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f3f3f1] text-3xl">
              ✦
            </div>

            <h2 className="mt-5 text-xl font-semibold text-[#202020]">
              Ready to Analyze Jobs
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Run the recommendation API to fetch your candidate profile,
              available jobs, and personalized matching results.
            </p>

            <button
              onClick={handleTestAPI}
              className="mt-6 rounded-full bg-[#202020] px-7 py-3 text-sm font-medium text-white transition hover:bg-black"
            >
              Start Analysis
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && !responseData && (
          <div className="rounded-3xl border border-gray-200 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-gray-200 border-t-[#202020]" />

            <p className="mt-5 text-sm font-medium text-gray-700">
              Analyzing candidate and job data...
            </p>

            <p className="mt-2 text-xs text-gray-400">
              Please wait while the recommendation API processes the data.
            </p>
          </div>
        )}

        {/* API Response UI */}
        {responseData && (
          <div className="space-y-8">

            {/* Overview Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <SummaryCard
                label="Candidate ID"
                value={candidate?.candidate_id ?? "-"}
                subtitle="Current candidate"
                icon="◎"
              />

              <SummaryCard
                label="Available Jobs"
                value={responseData.total_jobs ?? jobs.length}
                subtitle="Eligible jobs in database"
                icon="▤"
              />

              <SummaryCard
                label="Jobs Analyzed"
                value={
                  responseData.total_matches_calculated ??
                  matchingResults.length
                }
                subtitle="Matching calculations completed"
                icon="⌘"
              />

              <SummaryCard
                label="Recommended Jobs"
                value={
                  responseData.total_recommended_jobs ??
                  recommendedJobs.length
                }
                subtitle={`${minimumScoreLabel} minimum match`}
                icon="✦"
              />

              <SummaryCard
                label="Candidate Skills"
                value={candidate?.skills?.length ?? 0}
                subtitle="Skills available for matching"
                icon="✧"
              />
            </div>

            {/* Candidate Profile */}
            <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
              <SectionHeader
                eyebrow="Candidate Information"
                title="Candidate Profile"
                description="The information used by the recommendation engine."
                right={
                  <span className="rounded-full bg-[#f3f3f1] px-4 py-2 text-xs font-medium text-gray-600">
                    ID: {candidate?.candidate_id ?? "-"}
                  </span>
                }
              />

              <div className="space-y-6 p-6 sm:p-8">
                <div>
                  <FieldLabel>Professional Headline</FieldLabel>
                  <p className="rounded-2xl bg-[#f7f7f5] px-5 py-4 text-sm font-medium text-gray-800">
                    {candidate?.headline || "Not provided"}
                  </p>
                </div>

                <div>
                  <FieldLabel>Professional Summary</FieldLabel>
                  <p className="rounded-2xl bg-[#f7f7f5] px-5 py-4 text-sm leading-7 text-gray-600">
                    {candidate?.summary || "Not provided"}
                  </p>
                </div>

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <FieldLabel>Candidate Skills</FieldLabel>
                    <span className="text-xs text-gray-400">
                      {candidate?.skills?.length || 0} Skills
                    </span>
                  </div>

                  <DataChips
                    items={candidate?.skills}
                    emptyMessage="No candidate skills found."
                  />
                </div>

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <FieldLabel>Candidate Qualifications</FieldLabel>
                    <span className="text-xs text-gray-400">
                      {candidate?.qualifications?.length || 0} Qualifications
                    </span>
                  </div>

                  <DataChips
                    items={candidate?.qualifications}
                    emptyMessage="No qualifications found."
                  />
                </div>
              </div>
            </section>

            {/* Recommended Jobs */}
            <section>
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
                    Personalized Recommendations
                  </p>

                  <h2 className="text-2xl font-semibold tracking-tight text-[#202020]">
                    Recommended Jobs
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Jobs ranked by final hybrid matching score.
                    {minimumMatchScore !== null &&
                    minimumMatchScore !== undefined
                      ? ` Only jobs with at least ${minimumMatchScore}% match are included.`
                      : " Jobs returned by the backend recommendation filter are displayed."}
                  </p>
                </div>

                <span className="w-fit rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-600">
                  {recommendedJobs.length} Recommended
                </span>
              </div>

              {recommendedJobs.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {recommendedJobs.map((match, index) => {
                    const job =
                      jobsMap.get(String(match.job_id)) || {};

                    return (
                      <RecommendedJobCard
                        key={match.job_id ?? index}
                        match={match}
                        job={job}
                        index={index}
                        minimumMatchScore={minimumMatchScore}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">
                  <div className="text-3xl">◎</div>

                  <h3 className="mt-4 font-semibold text-gray-800">
                    No Recommended Jobs Found
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    No available job currently meets the minimum
                    {minimumMatchScore !== null &&
                    minimumMatchScore !== undefined
                      ? ` ${minimumMatchScore}% `
                      : " "}matching threshold.
                    Consider improving your profile skills and summary.
                  </p>
                </div>
              )}
            </section>

            {/* Matching Results */}
            <section>
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
                    Recommendation Analysis
                  </p>

                  <h2 className="text-2xl font-semibold tracking-tight text-[#202020]">
                    All Job Matching Results
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Structured and semantic matching calculations for every eligible job.
                  </p>
                </div>

                <span className="w-fit rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-600">
                  {matchingResults.length} Results
                </span>
              </div>

              {matchingResults.length > 0 ? (
                <div className="space-y-6">
                  {matchingResults.map((match, index) => {
                    const job =
                      jobsMap.get(String(match.job_id)) || {};

                    return (
                      <JobMatchCard
                        key={match.job_id ?? index}
                        match={match}
                        job={job}
                        index={index}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-3xl border border-gray-200 bg-white p-10 text-center">
                  <p className="text-sm text-gray-500">
                    No matching results are available in the API response.
                  </p>
                </div>
              )}
            </section>

            {/* Available Jobs */}
            <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
                    Database Records
                  </p>

                  <h2 className="text-xl font-semibold text-[#202020]">
                    Available Jobs
                  </h2>
                </div>

                <span className="rounded-full bg-[#f3f3f1] px-4 py-2 text-xs font-medium text-gray-600">
                  {jobs.length} Jobs
                </span>
              </div>

              {jobs.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {jobs.map((job) => (
                    <div
                      key={job.job_id}
                      className="rounded-2xl border border-gray-200 p-5 transition hover:border-gray-300"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-gray-400">
                            JOB #{job.job_id}
                          </p>

                          <h3 className="mt-1 font-semibold text-gray-800">
                            {job.job_title}
                          </h3>
                        </div>

                        <span className="rounded-full bg-[#f3f3f1] px-3 py-1 text-[11px] font-medium text-gray-500">
                          Available
                        </span>
                      </div>

                      <p className="line-clamp-3 text-sm leading-6 text-gray-500">
                        {job.job_description || "No description available."}
                      </p>

                      <div className="mt-5">
                        <FieldLabel>Required Skills</FieldLabel>
                        <DataChips
                          items={job.skills}
                          emptyMessage="No required skills."
                          compact
                        />
                      </div>

                      <div className="mt-4">
                        <FieldLabel>Required Qualifications</FieldLabel>
                        <DataChips
                          items={job.qualifications}
                          emptyMessage="No required qualifications."
                          compact
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No eligible jobs found in the database.
                </p>
              )}
            </section>

            {/* Raw API Response */}
            <details className="overflow-hidden rounded-3xl border border-gray-800 bg-[#202020] shadow-sm">
              <summary className="cursor-pointer px-6 py-5 text-sm font-medium text-white">
                View Complete Raw API Response
                <span className="ml-2 text-xs font-normal text-gray-400">
                  JSON
                </span>
              </summary>

              <div className="border-t border-white/10 p-6">
                <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap break-words text-xs leading-6 text-gray-300">
                  {JSON.stringify(responseData, null, 2)}
                </pre>
              </div>
            </details>
          </div>
        )}
      </div>
    </section>
  );
}

/* ----------------------------------
   Summary Card
---------------------------------- */

function SummaryCard({ label, value, subtitle, icon }) {
  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>

        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3f3f1] text-lg text-gray-600">
          {icon}
        </span>
      </div>

      <p className="mt-5 text-3xl font-semibold tracking-tight text-[#202020]">
        {value}
      </p>

      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

/* ----------------------------------
   Section Header
---------------------------------- */

function SectionHeader({ eyebrow, title, description, right }) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-6 py-6 sm:flex-row sm:items-center sm:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
          {eyebrow}
        </p>

        <h2 className="mt-2 text-xl font-semibold text-[#202020]">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>

      {right}
    </div>
  );
}

/* ----------------------------------
   Recommended Job Card
---------------------------------- */

function RecommendedJobCard({
  match,
  job,
  index,
  minimumMatchScore,
}) {
  const score = Number(match.final_match_score);
  const validScore = Number.isFinite(score);

  return (
    <article className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:border-gray-300">
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Recommendation #{index + 1} · Job ID: {match.job_id}
            </p>

            <h3 className="mt-2 text-lg font-semibold text-[#202020]">
              {match.job_title || job.job_title || "Untitled Job"}
            </h3>
          </div>

          <span className="rounded-full border border-gray-200 bg-[#f7f7f5] px-3 py-1.5 text-xs font-medium text-gray-600">
            Recommended
          </span>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-500">
          {job.job_description || "Job description not available."}
        </p>

        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Final Match Score
            </p>

            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-[#202020]">
              {validScore ? `${score.toFixed(2)}%` : "N/A"}
            </p>
          </div>

          <span className="text-xs text-gray-400">
            Minimum:{" "}
            {minimumMatchScore !== null &&
            minimumMatchScore !== undefined
              ? `${minimumMatchScore}%`
              : "Not provided"}
          </span>
        </div>

        {validScore && (
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#303030] transition-all"
              style={{
                width: `${Math.min(100, Math.max(0, score))}%`,
              }}
            />
          </div>
        )}

        <div className="mt-5 border-t border-gray-100 pt-4">
          <p className="mb-2 text-xs font-semibold text-gray-600">
            Required Skills
          </p>

          <DataChips
            items={job.skills}
            emptyMessage="No required skills."
            compact
          />
        </div>
      </div>
    </article>
  );
}

/* ----------------------------------
   Job Match Card
---------------------------------- */

function JobMatchCard({ match, job, index }) {
  const structured = match.structured_matching || {};
  const semantic = match.semantic_matching || {};

  const skills = structured.skills || {};
  const qualifications = structured.qualifications || {};

  const jobTitle = match.job_title || job.job_title || "Untitled Job";

  const hasFinalScore =
    match.final_match_score !== null &&
    match.final_match_score !== undefined &&
    Number.isFinite(Number(match.final_match_score));

  const finalScore = hasFinalScore
    ? Number(match.final_match_score)
    : null;

  const finalScoreWidth = hasFinalScore
    ? Math.min(100, Math.max(0, finalScore))
    : 0;

  return (
    <article className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
            Job Match #{index + 1} · Job ID: {match.job_id}
          </p>

          <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#202020]">
            {jobTitle}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {job.job_description
              ? `${job.job_description.slice(0, 150)}${
                  job.job_description.length > 150 ? "..." : ""
                }`
              : "Job description not available."}
          </p>
        </div>

        <span className="w-fit rounded-full border border-gray-200 bg-[#f7f7f5] px-4 py-2 text-xs font-medium text-gray-600">
          Analysis Completed
        </span>
      </div>

      {/* Final Weighted Score */}
      <div className="border-b border-gray-100 bg-[#fafaf9] px-6 py-5 sm:px-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
              Final Weighted Match Score
            </p>

            <p className="mt-1 text-sm text-gray-600">
              Skills 40% · Qualifications 20% · Headline 15% · Summary 25%
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-3xl font-semibold tracking-tight tabular-nums text-[#202020]">
              {hasFinalScore ? `${finalScore.toFixed(2)}%` : "N/A"}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Calculated by backend
            </p>
          </div>
        </div>

        {hasFinalScore && (
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#303030] transition-all"
              style={{ width: `${finalScoreWidth}%` }}
            />
          </div>
        )}

        <p className="mt-3 text-xs leading-5 text-gray-400">
          Provisional score: semantic cosine similarities are normalized
          for this test and are not yet calibrated relevance percentages.
        </p>
      </div>

      <div className="space-y-8 p-6 sm:p-7">
        {/* Structured Matching */}
        <div>
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
              Method 01
            </p>

            <h4 className="mt-1 text-lg font-semibold text-[#202020]">
              Structured Matching
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              Exact matching based on candidate and job database IDs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <StructuredMetric title="Required Skills" data={skills} />

            <StructuredMetric
              title="Required Qualifications"
              data={qualifications}
            />
          </div>
        </div>

        {/* Semantic Matching */}
        <div>
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
              Method 02
            </p>

            <h4 className="mt-1 text-lg font-semibold text-[#202020]">
              Semantic Matching
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              Text similarity calculated using the Sentence Transformer model.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <SemanticMetric
              title="Professional Headline"
              description="Candidate headline vs. job title and description"
              value={semantic.headline_similarity}
            />

            <SemanticMetric
              title="Professional Summary"
              description="Candidate summary vs. job description"
              value={semantic.summary_similarity}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

/* ----------------------------------
   Structured Metric
---------------------------------- */

function StructuredMetric({ title, data }) {
  const score = data?.score;
  const hasScore = score !== null && score !== undefined;
  const percentage = hasScore ? Number(score) : 0;

  return (
    <div className="rounded-2xl border border-gray-200 bg-[#fafaf9] p-5">
      <div className="flex items-start justify-between gap-3">
        <h5 className="text-sm font-semibold text-gray-700">{title}</h5>

        <span className="text-xl font-semibold tabular-nums text-[#202020]">
          {hasScore ? `${percentage.toFixed(2)}%` : "N/A"}
        </span>
      </div>

      {hasScore && (
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-[#303030] transition-all"
            style={{
              width: `${Math.min(100, Math.max(0, percentage))}%`,
            }}
          />
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-500">
        <span>
          Matched:{" "}
          <strong className="font-semibold text-gray-800">
            {data?.matched_count ?? data?.matched?.length ?? 0}
          </strong>
        </span>

        <span>
          Required:{" "}
          <strong className="font-semibold text-gray-800">
            {data?.required_count ??
              (data?.matched?.length || 0) + (data?.missing?.length || 0)}
          </strong>
        </span>
      </div>

      <div className="mt-5 border-t border-gray-200 pt-4">
        <p className="mb-2 text-xs font-semibold text-gray-600">
          Matched Items
        </p>

        <DataChips
          items={data?.matched}
          emptyMessage="No matched items."
          compact
        />
      </div>

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold text-gray-600">
          Missing Items
        </p>

        <DataChips
          items={data?.missing}
          emptyMessage="No missing items."
          compact
          muted
        />
      </div>
    </div>
  );
}

/* ----------------------------------
   Semantic Metric
---------------------------------- */

function SemanticMetric({ title, description, value }) {
  const validValue =
    value !== null &&
    value !== undefined &&
    Number.isFinite(Number(value));

  return (
    <div className="rounded-2xl border border-gray-200 bg-[#fafaf9] p-5">
      <p className="text-sm font-semibold text-gray-700">{title}</p>

      <p className="mt-1 text-xs leading-5 text-gray-400">
        {description}
      </p>

      <div className="mt-5">
        <p className="text-3xl font-semibold tracking-tight tabular-nums text-[#202020]">
          {validValue ? Number(value).toFixed(4) : "N/A"}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          Raw cosine similarity
        </p>
      </div>
    </div>
  );
}

/* ----------------------------------
   Field Label
---------------------------------- */

function FieldLabel({ children }) {
  return (
    <h4 className="mb-2 text-sm font-semibold text-gray-700">
      {children}
    </h4>
  );
}

/* ----------------------------------
   Data Chips
---------------------------------- */

function DataChips({
  items,
  emptyMessage,
  compact = false,
  muted = false,
}) {
  if (!items || items.length === 0) {
    return (
      <p className="text-xs text-gray-400">{emptyMessage}</p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, index) => {
        const itemName =
          typeof item === "string"
            ? item
            : item?.name ||
              item?.skill_name ||
              item?.qualification_name ||
              item?.title ||
              "Unknown";

        const itemId =
          typeof item === "object" ? item?.id : null;

        return (
          <span
            key={`${itemId ?? itemName}-${index}`}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs ${
              compact ? "py-1.5" : ""
            } ${
              muted
                ? "border-gray-200 bg-gray-100 text-gray-500"
                : "border-gray-200 bg-white text-gray-700"
            }`}
          >
            {itemName}

            {itemId !== null && itemId !== undefined && (
              <span className="text-[10px] text-gray-400">
                #{itemId}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
