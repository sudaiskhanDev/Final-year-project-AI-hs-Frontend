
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
      // Get access token from browser localStorage
      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error(
          "Access token not found. Please login first."
        );
      }

      // Call recommendation testing API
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

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || `API request failed (${response.status})`
        );
      }

      if (!result.success) {
        throw new Error(
          result.message || "Unable to fetch recommendation data."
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

  return (
    <section className="w-full bg-[#f5f5f3] px-6 py-16">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-gray-500">
            Development Testing
          </p>

          <h2 className="text-3xl font-semibold tracking-tight text-gray-900">
            Recommendation Data Testing
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
            Test the candidate and job data fetching functions
            using your currently logged-in candidate account.
          </p>
        </div>

        {/* Test Button */}
        <div className="mb-8 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Fetch Recommendation Data
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Calls GET /api/recommendations/test-data/
              </p>
            </div>

            <button
              onClick={handleTestAPI}
              disabled={loading}
              className="rounded-full bg-[#202020] px-7 py-3 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Fetching Data..." : "Run API Test"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-5">
            <h3 className="font-semibold text-red-700">
              API Error
            </h3>
            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* Response */}
        {responseData && (
          <div className="space-y-8">

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SummaryCard
                title="Candidate ID"
                value={responseData.candidate?.candidate_id ?? "-"}
              />

              <SummaryCard
                title="Total Skills"
                value={responseData.candidate?.skills?.length ?? 0}
              />

              <SummaryCard
                title="Total Jobs"
                value={responseData.total_jobs ?? 0}
              />
            </div>

            {/* Candidate Data */}
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-xl font-semibold text-gray-900">
                Candidate Matching Data
              </h3>

              <div className="space-y-5">

                <DataField
                  label="Professional Headline"
                  value={responseData.candidate?.headline}
                />

                <DataField
                  label="Professional Summary"
                  value={responseData.candidate?.summary}
                />

                {/* Candidate Skills */}
                <div>
                  <h4 className="mb-3 text-sm font-semibold text-gray-700">
                    Candidate Skills
                  </h4>

                  <DataList
                    items={responseData.candidate?.skills}
                    emptyMessage="No skills found."
                  />
                </div>

                {/* Candidate Qualifications */}
                <div>
                  <h4 className="mb-3 text-sm font-semibold text-gray-700">
                    Candidate Qualifications
                  </h4>

                  <DataList
                    items={responseData.candidate?.qualifications}
                    emptyMessage="No qualifications found."
                  />
                </div>

              </div>
            </div>

            {/* Jobs Data */}
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">
                  Available Jobs Data
                </h3>

                <span className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700">
                  {responseData.total_jobs} Jobs
                </span>
              </div>

              {responseData.jobs?.length > 0 ? (
                <div className="space-y-5">

                  {responseData.jobs.map((job) => (
                    <div
                      key={job.job_id}
                      className="rounded-2xl border border-gray-200 p-5"
                    >
                      <div className="mb-4">
                        <p className="text-xs font-medium text-gray-400">
                          JOB ID: {job.job_id}
                        </p>

                        <h4 className="mt-1 text-lg font-semibold text-gray-900">
                          {job.job_title}
                        </h4>
                      </div>

                      <div className="mb-5">
                        <h5 className="mb-2 text-sm font-semibold text-gray-700">
                          Job Description
                        </h5>

                        <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
                          {job.job_description || "No description available."}
                        </p>
                      </div>

                      <div className="mb-4">
                        <h5 className="mb-3 text-sm font-semibold text-gray-700">
                          Required Skills
                        </h5>

                        <DataList
                          items={job.skills}
                          emptyMessage="No required skills."
                        />
                      </div>

                      <div>
                        <h5 className="mb-3 text-sm font-semibold text-gray-700">
                          Required Qualifications
                        </h5>

                        <DataList
                          items={job.qualifications}
                          emptyMessage="No required qualifications."
                        />
                      </div>
                    </div>
                  ))}

                </div>
              ) : (
                <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">
                  No eligible jobs found in the database.
                </p>
              )}
            </div>

            {/* Raw JSON */}
            <div className="rounded-3xl border border-gray-200 bg-[#202020] p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-white">
                Complete API Response
              </h3>

              <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap break-words text-xs leading-6 text-gray-300">
                {JSON.stringify(responseData, null, 2)}
              </pre>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}


// Summary Card
function SummaryCard({ title, value }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-gray-900">
        {value}
      </p>
    </div>
  );
}


// Data Field
function DataField({ label, value }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-gray-700">
        {label}
      </h4>

      <p className="whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
        {value || "Not provided"}
      </p>
    </div>
  );
}


// Skills and Qualifications List
function DataList({ items, emptyMessage }) {
  if (!items || items.length === 0) {
    return (
      <p className="text-sm text-gray-400">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item.id}
          className="rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700"
        >
          {item.name}
          <span className="ml-2 text-xs text-gray-400">
            ID: {item.id}
          </span>
        </span>
      ))}
    </div>
  );
}
