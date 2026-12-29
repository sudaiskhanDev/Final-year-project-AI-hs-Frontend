
"use client";

import { useCallback, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const PARSER_API = `${API_BASE_URL}/api/ai/parse-cv`;
const PROCESSING_API = `${API_BASE_URL}/api/dashboards/candidate/cv-processing/`;

// ============================================================
// HELPERS
// ============================================================

function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "Not extracted";
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.length
      ? value.map(formatValue).join(", ")
      : "Not extracted";
  }

  if (typeof value === "object") {
    if (value.raw) return String(value.raw);

    if (value.city || value.state || value.country) {
      return [value.city, value.state, value.country]
        .filter(Boolean)
        .join(", ");
    }

    return JSON.stringify(value);
  }

  return String(value);
}

// ============================================================
// REUSABLE UI COMPONENTS
// ============================================================

function Section({ title, children, action }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-stone-900">
          {title}
        </h3>
        {action}
      </div>

      {children}
    </section>
  );
}

function EmptyState({ message = "No information available." }) {
  return (
    <p className="text-sm text-stone-400">
      {message}
    </p>
  );
}

function InfoField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-400">
        {label}
      </p>

      <p className="break-words text-sm font-medium text-stone-800">
        {formatValue(value)}
      </p>
    </div>
  );
}

function StringList({ items, emptyMessage }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, index) => {
        const label =
          typeof item === "object" && item !== null
            ? item.name || item.raw_value || item.language || JSON.stringify(item)
            : item;

        return (
          <span
            key={`${label}-${index}`}
            className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700"
          >
            {formatValue(label)}
          </span>
        );
      })}
    </div>
  );
}

function StatusBanner({ title, description, variant = "success" }) {
  const styles = {
    success: "border-green-200 bg-green-50 text-green-900",
    error: "border-red-200 bg-red-50 text-red-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
  };

  return (
    <div className={`rounded-2xl border p-5 ${styles[variant]}`}>
      <h3 className="font-semibold">{title}</h3>

      {description && (
        <p className="mt-1 text-sm opacity-80">
          {description}
        </p>
      )}
    </div>
  );
}

// ============================================================
// MATCHED MASTER RECORDS
// ============================================================

function MatchedRecords({ items, emptyMessage }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div
          key={`${item.id}-${index}`}
          className="rounded-xl border border-green-100 bg-green-50 p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-stone-800">
                {item.name}
              </p>

              <p className="mt-1 text-xs text-stone-500">
                Master ID: {item.id}
              </p>
            </div>

            <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-semibold uppercase text-green-700">
              {item.match_type || "Matched"}
            </span>
          </div>

          {item.matched_raw_values?.length > 0 && (
            <p className="mt-2 text-xs text-stone-500">
              Extracted as: {item.matched_raw_values.join(", ")}
            </p>
          )}

          {item.proficiency_details?.length > 0 && (
            <div className="mt-3 space-y-1 border-t border-green-200 pt-2">
              {item.proficiency_details.map((detail, i) => (
                <p key={i} className="text-xs text-stone-600">
                  Proficiency:{" "}
                  {detail.proficiency_lvl || "Needs review"}
                  {!detail.proficiency_valid &&
                    " (Unrecognized level)"}
                </p>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ============================================================
// UNMATCHED RECORDS
// ============================================================

function UnmatchedRecords({ items, title }) {
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <p className="text-sm text-green-700">
        All extracted entries were matched.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div
          key={`${item}-${index}`}
          className="rounded-xl border border-red-100 bg-red-50 p-3"
        >
          <p className="text-sm font-medium text-red-800">
            {item}
          </p>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// FUZZY SUGGESTIONS
// ============================================================

function Suggestions({ items }) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-amber-700">
        Possible Matches - Review Required
      </h4>

      {items.map((item, index) => (
        <div
          key={index}
          className="rounded-xl border border-amber-200 bg-amber-50 p-3"
        >
          <p className="text-sm font-semibold text-stone-800">
            {item.raw_value}
          </p>

          <p className="mt-2 text-xs text-stone-500">
            Suggested master records:
          </p>

          <div className="mt-2 flex flex-wrap gap-2">
            {item.suggestions?.map((suggestion, i) => (
              <span
                key={i}
                className="rounded-full bg-white px-3 py-1 text-xs text-stone-700"
              >
                {suggestion.name} (ID: {suggestion.id})
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// MATCHING SECTION
// ============================================================

function MatchingSection({ title, result }) {
  if (!result) return null;

  return (
    <Section
      title={title}
      action={
        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
          {result.matched?.length || 0} matched
        </span>
      }
    >
      <div className="space-y-5">
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-green-700">
            Matched Records
          </h4>

          <MatchedRecords
            items={result.matched}
            emptyMessage="No master records matched."
          />
        </div>

        <div className="border-t border-stone-100 pt-4">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-red-700">
            Unmatched Records
          </h4>

          <UnmatchedRecords items={result.unmatched} />
        </div>

        <Suggestions items={result.suggestions} />
      </div>
    </Section>
  );
}

// ============================================================
// EXPERIENCE SECTION
// ============================================================

function ExperienceSection({ items }) {
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <Section title="Work Experience">
        <EmptyState />
      </Section>
    );
  }

  return (
    <Section title="Work Experience">
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl bg-stone-50 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-stone-900">
                  {item.designation}
                </h4>

                <p className="mt-1 text-sm text-stone-600">
                  {item.company_name}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                  item.is_valid
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {item.is_valid ? "Valid" : "Needs Review"}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoField
                label="Start Date"
                value={item.start_date}
              />

              <InfoField
                label="End Date"
                value={
                  item.end_date ||
                  (item.is_current ? "Present" : null)
                }
              />

              <InfoField
                label="Location"
                value={item.location}
              />

              <InfoField
                label="Employment Type"
                value={item.employment_type}
              />
            </div>

            {item.responsibilities?.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase text-stone-400">
                  Responsibilities
                </p>

                <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
                  {item.responsibilities.map((value, i) => (
                    <li key={i}>{formatValue(value)}</li>
                  ))}
                </ul>
              </div>
            )}

            {item.technologies?.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase text-stone-400">
                  Technologies
                </p>

                <StringList items={item.technologies} />
              </div>
            )}

            {item.validation_errors?.length > 0 && (
              <div className="mt-4 rounded-lg bg-red-50 p-3">
                <p className="mb-2 text-xs font-semibold text-red-700">
                  Validation Issues
                </p>

                {item.validation_errors.map((error, i) => (
                  <p key={i} className="text-xs text-red-600">
                    - {error}
                  </p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

// ============================================================
// MAIN PROCESSED RESULTS
// ============================================================

function ProcessedResults({ data, parserData, onClose, onReparse }) {
  const personal = data.personal_information || {};
  const summary = data.processing_summary || {};

  const location = personal.location;

  return (
    <div className="space-y-5">
      <StatusBanner
        title="CV Processing Completed"
        description="Your CV has been parsed and compared with JobNest master records."
      />

      {/* Processing Summary */}

      <Section title="Processing Summary">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Object.entries(summary)
            .filter(([key, value]) => {
              return (
                value &&
                typeof value === "object" &&
                "extracted" in value
              );
            })
            .map(([key, value]) => (
              <div
                key={key}
                className="rounded-xl bg-stone-50 p-4"
              >
                <p className="text-xs font-semibold uppercase text-stone-400">
                  {key}
                </p>

                <p className="mt-2 text-xl font-bold text-stone-900">
                  {value.matched ?? value.valid ?? 0}
                  <span className="ml-1 text-xs font-medium text-stone-400">
                    / {value.extracted}
                  </span>
                </p>

                <p className="mt-1 text-xs text-stone-500">
                  {value.unmatched !== undefined
                    ? `${value.unmatched} unmatched`
                    : value.invalid !== undefined
                      ? `${value.invalid} invalid`
                      : ""}
                </p>
              </div>
            ))}
        </div>
      </Section>

      {/* Personal Information */}

      <Section title="Personal Information">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoField
            label="Full Name"
            value={personal.full_name}
          />

          <InfoField
            label="First Name"
            value={personal.first_name}
          />

          <InfoField
            label="Last Name"
            value={personal.last_name}
          />

          <InfoField
            label="Email"
            value={personal.emails}
          />

          <InfoField
            label="Phone"
            value={personal.phones}
          />

          <InfoField
            label="Location"
            value={location}
          />
        </div>
      </Section>

      {/* Professional Summary */}

      <Section title="Professional Summary">
        <p className="whitespace-pre-wrap text-sm leading-7 text-stone-700">
          {formatValue(data.summary)}
        </p>
      </Section>

      {/* Skills Matching */}

      <MatchingSection
        title="Skills Matching"
        result={data.skills}
      />

      {/* Qualifications Matching */}

      <MatchingSection
        title="Qualifications Matching"
        result={data.qualifications}
      />

      {/* Languages Matching */}

      <MatchingSection
        title="Languages Matching"
        result={data.languages}
      />

      {/* Experience */}

      <ExperienceSection items={data.experience} />

      {/* Projects */}

      <Section title="Projects">
        {Array.isArray(data.projects) &&
        data.projects.length > 0 ? (
          <div className="space-y-3">
            {data.projects.map((project, index) => (
              <div
                key={index}
                className="rounded-xl bg-stone-50 p-4"
              >
                <h4 className="text-sm font-semibold text-stone-900">
                  {project.name || project.title || "Project"}
                </h4>

                <p className="mt-2 text-sm text-stone-600">
                  {formatValue(project.description)}
                </p>

                {project.technologies && (
                  <div className="mt-3">
                    <StringList items={project.technologies} />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </Section>

      {/* Certifications */}

      <Section title="Certifications">
        {Array.isArray(data.certifications) &&
        data.certifications.length > 0 ? (
          <div className="space-y-3">
            {data.certifications.map((item, index) => (
              <div
                key={index}
                className="rounded-xl bg-stone-50 p-4"
              >
                <InfoField
                  label="Certification"
                  value={item.name}
                />

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <InfoField
                    label="Issuer"
                    value={item.issuer}
                  />

                  <InfoField
                    label="Issue Date"
                    value={item.issue_date}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </Section>

      {/* Parser Metadata */}

      <Section title="Parser Information">
        <InfoField
          label="Parser Version"
          value={data.metadata?.parser_version}
        />

        <div className="mt-4">
          <InfoField
            label="Total Experience"
            value={
              data.total_experience_years !== undefined
                ? `${data.total_experience_years} years`
                : null
            }
          />
        </div>
      </Section>

      {/* Original Parser JSON */}

      <details className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-stone-800">
          View Original Parser JSON
        </summary>

        <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words border-t border-stone-200 bg-stone-950 p-4 text-xs leading-6 text-green-300">
          {JSON.stringify(parserData, null, 2)}
        </pre>
      </details>

      {/* Footer */}

      <div className="flex flex-col justify-end gap-3 border-t border-stone-200 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={onReparse}
          className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-700 hover:bg-stone-100"
        >
          Parse Again
        </button>

        <button
          type="button"
          onClick={onClose}
          className="rounded-xl bg-[#281E1C] px-7 py-3 text-sm font-semibold text-white hover:bg-[#44332F]"
        >
          Close
        </button>
      </div>

      <StatusBanner
        variant="warning"
        title="Review Required"
        description="Your extracted information has not been saved to your candidate profile. Database saving will happen only after the confirmation step."
      />
    </div>
  );
}

// ============================================================
// MODAL
// ============================================================

export default function CVParserModal({ resume, onClose }) {
  const [status, setStatus] = useState("idle");
  const [stage, setStage] = useState("");
  const [parserData, setParserData] = useState(null);
  const [processedData, setProcessedData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // ----------------------------------------------------------
  // PARSE CV + PROCESS CV
  // ----------------------------------------------------------

  const handleParseCV = useCallback(async () => {
    setStatus("loading");
    setStage("Parsing your CV...");
    setErrorMessage("");
    setParserData(null);
    setProcessedData(null);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      if (!resume?.resume_id) {
        throw new Error("Resume ID is missing.");
      }

      // ======================================================
      // STEP 1: CALL EXISTING CV PARSER API
      // ======================================================

      const parserResponse = await fetch(
        `${PARSER_API}/${resume.resume_id}/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const parserResult = await parserResponse.json();

      if (!parserResponse.ok || !parserResult.success) {
        throw new Error(
          parserResult.message ||
          parserResult.error ||
          "Unable to parse this CV."
        );
      }

      const extractedData = parserResult.data;

      if (
        !extractedData ||
        typeof extractedData !== "object" ||
        Array.isArray(extractedData)
      ) {
        throw new Error(
          "CV Parser returned invalid data."
        );
      }

      setParserData(extractedData);

      // ======================================================
      // STEP 2: SEND COMPLETE JSON TO PROCESSING API
      // ======================================================

      setStage("Matching skills, qualifications and languages...");

      const processingResponse = await fetch(
        PROCESSING_API,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(extractedData),
        }
      );

      const processingResult = await processingResponse.json();

      if (
        !processingResponse.ok ||
        !processingResult.success
      ) {
        throw new Error(
          processingResult.message ||
          processingResult.error ||
          "CV processing failed."
        );
      }

      if (!processingResult.data) {
        throw new Error(
          "CV Processing API returned an empty response."
        );
      }

      // ======================================================
      // STEP 3: DISPLAY PROCESSED RESULTS
      // ======================================================

      setProcessedData(processingResult.data);
      setStatus("success");
      setStage("");

    } catch (error) {
      setErrorMessage(
        error.message ||
        "Something went wrong while processing your CV."
      );

      setStatus("error");
      setStage("");
    }
  }, [resume?.resume_id]);

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-[#F7F6F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}

        <header className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-stone-900">
              CV Processing
            </h2>

            <p className="mt-1 text-sm text-stone-500">
              Extract and match your resume information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-xl text-stone-600 transition hover:bg-stone-200"
          >
            &times;
          </button>
        </header>

        {/* Body */}

        <div className="overflow-y-auto p-5 sm:p-7">

          {/* IDLE */}

          {status === "idle" && (
            <div className="mx-auto max-w-xl py-10 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCECE7] text-[#C83214]">
                <svg
                  className="h-8 w-8"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.7}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h7l5 5v11a2 2 0 01-2 2z"
                  />
                </svg>
              </div>

              <h3 className="text-xl font-semibold text-stone-900">
                Process your CV?
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-stone-500">
                JobNest will extract your resume information
                and compare your skills, qualifications and
                languages with the available master records.
              </p>

              <div className="mx-auto mt-6 max-w-md rounded-xl border border-stone-200 bg-white p-4 text-left">
                <p className="text-xs font-medium uppercase tracking-wide text-stone-400">
                  Selected Resume
                </p>

                <p className="mt-2 break-all text-sm font-semibold text-stone-800">
                  {formatValue(resume?.file_name)}
                </p>

                <p className="mt-1 text-xs text-stone-400">
                  Resume ID: {formatValue(resume?.resume_id)}
                </p>
              </div>

              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleParseCV}
                  className="rounded-xl bg-[#281E1C] px-7 py-3 text-sm font-semibold text-white hover:bg-[#44332F]"
                >
                  Parse & Process CV
                </button>
              </div>
            </div>
          )}

          {/* LOADING */}

          {status === "loading" && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-stone-200 border-t-[#C83214]" />

              <h3 className="mt-6 text-lg font-semibold text-stone-900">
                Processing your CV...
              </h3>

              <p className="mt-2 text-sm text-stone-500">
                {stage}
              </p>

              <p className="mt-2 text-xs text-stone-400">
                Please wait. Do not close this window.
              </p>
            </div>
          )}

          {/* ERROR */}

          {status === "error" && (
            <div className="mx-auto max-w-xl py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
                !
              </div>

              <h3 className="mt-4 text-lg font-semibold text-stone-900">
                Processing Failed
              </h3>

              <p className="mt-2 break-words text-sm text-red-600">
                {errorMessage}
              </p>

              {parserData && (
                <p className="mt-3 text-xs text-stone-500">
                  Parser completed successfully, but the
                  processing step failed. You can retry.
                </p>
              )}

              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setErrorMessage("");
                  }}
                  className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={handleParseCV}
                  className="rounded-xl bg-[#281E1C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#44332F]"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* SUCCESS */}

          {status === "success" && processedData && (
            <ProcessedResults
              data={processedData}
              parserData={parserData}
              onClose={onClose}
              onReparse={handleParseCV}
            />
          )}
        </div>
      </div>
    </div>
  );
}
