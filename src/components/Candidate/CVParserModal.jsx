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
    return JSON.stringify(value);
  }

  return String(value);
}

// Extract readable values from parser objects.
// Supports strings and objects containing content, text, value, or name.

function getTextValue(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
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
      ? value.map(getTextValue).filter(Boolean).join(", ")
      : null;
  }

  if (typeof value === "object") {
    const possibleValue =
      value.content ??
      value.text ??
      value.value ??
      value.name ??
      value.label;

    if (possibleValue !== undefined && possibleValue !== null) {
      return getTextValue(possibleValue);
    }
  }

  return null;
}

function getFirstValue(source, keys) {
  if (!source || typeof source !== "object") {
    return null;
  }

  for (const key of keys) {
    const value = source[key];

    if (
      value !== null &&
      value !== undefined &&
      value !== ""
    ) {
      return value;
    }
  }

  return null;
}

function getFirstText(source, keys) {
  for (const key of keys) {
    const value = getTextValue(source?.[key]);

    if (value) {
      return value;
    }
  }

  return null;
}

function getArrayValue(source, keys) {
  for (const key of keys) {
    const value = source?.[key];

    if (Array.isArray(value)) {
      return value;
    }

    if (
      value &&
      typeof value === "object" &&
      Array.isArray(value.content)
    ) {
      return value.content;
    }

    if (
      value &&
      typeof value === "object" &&
      Array.isArray(value.items)
    ) {
      return value.items;
    }
  }

  return [];
}

function formatLocation(value) {
  if (!value) {
    return "Not extracted";
  }

  if (typeof value !== "object") {
    return getTextValue(value) || "Not extracted";
  }

  const directValue = getTextValue(
    value.content ??
    value.text ??
    value.value
  );

  if (directValue) {
    return directValue;
  }

  const parts = [
    getTextValue(value.address),
    getTextValue(value.city),
    getTextValue(value.state),
    getTextValue(value.province),
    getTextValue(value.region),
    getTextValue(value.country),
  ].filter(Boolean);

  return parts.length
    ? parts.join(", ")
    : "Not extracted";
}

function getDisplayItems(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "object" && item !== null) {
          return (
            getTextValue(item.text) ||
            getTextValue(item.description) ||
            getTextValue(item.name) ||
            getTextValue(item.value) ||
            getTextValue(item.content) ||
            ""
          );
        }

        return String(item ?? "");
      })
      .filter(Boolean);
  }

  if (
    value &&
    typeof value === "object" &&
    Array.isArray(value.content)
  ) {
    return getDisplayItems(value.content);
  }

  if (
    value &&
    typeof value === "object" &&
    Array.isArray(value.items)
  ) {
    return getDisplayItems(value.items);
  }

  const textValue = getTextValue(value);

  return textValue ? [textValue] : [];
}

function getReasonLabel(reason) {
  const labels = {
    fuzzy_match: "Fuzzy suggestion",
    ambiguous_exact_match: "Multiple exact matches",
    ambiguous_alias_match: "Multiple alias matches",
  };

  return labels[reason] || "Review required";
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

function EmptyState({
  message = "No information available.",
}) {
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

function StringList({
  items,
  emptyMessage = "No information available.",
}) {
  if (!Array.isArray(items) || items.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, index) => {
        const label =
          typeof item === "string"
            ? item
            : String(item ?? "");

        return (
          <span
            key={`${label}-${index}`}
            className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700"
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

function StatusBanner({
  title,
  description,
  variant = "success",
}) {
  const styles = {
    success: "border-green-200 bg-green-50 text-green-900",
    error: "border-red-200 bg-red-50 text-red-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
  };

  return (
    <div className={`rounded-2xl border p-5 ${styles[variant]}`}>
      <h3 className="font-semibold">
        {title}
      </h3>

      {description && (
        <p className="mt-1 text-sm opacity-80">
          {description}
        </p>
      )}
    </div>
  );
}

// ============================================================
// EXTRACTED PERSONAL INFORMATION
// ============================================================

function ExtractedProfile({ parserData }) {
  if (!parserData || typeof parserData !== "object") {
    return null;
  }

  const personal =
    parserData.personal_information ||
    parserData.personal_info ||
    {};

  const fullName =
    getFirstText(personal, [
      "full_name",
      "name",
    ]) ||
    [
      getFirstText(personal, ["first_name"]),
      getFirstText(personal, ["last_name"]),
    ]
      .filter(Boolean)
      .join(" ") ||
    null;

  const email = getFirstText(personal, [
    "email",
    "email_address",
  ]);

  const phone = getFirstText(personal, [
    "phone",
    "phone_number",
    "phone_no",
  ]);

  const location = getFirstValue(personal, [
    "location",
    "address",
  ]);

  const headline =
    getFirstText(parserData, [
      "professional_headline",
      "headline",
    ]) ||
    getFirstText(personal, [
      "professional_headline",
      "headline",
    ]) ||
    getTextValue(
      parserData.additional_sections?.headline?.content
    );

  const links =
    personal.links ||
    parserData.links ||
    {};

  const linkedin = getFirstText(links, [
    "linkedin",
    "linkedIn",
  ]);

  const github = getFirstText(links, [
    "github",
    "git_hub",
  ]);

  const portfolio = getFirstText(links, [
    "portfolio",
  ]);

  const website = getFirstText(links, [
    "website",
    "other",
  ]);

  const hasPersonalInformation = Boolean(
    fullName ||
    email ||
    phone ||
    location
  );

  const hasLinks = Boolean(
    linkedin ||
    github ||
    portfolio ||
    website
  );

  return (
    <div className="space-y-5">

      {/* PERSONAL INFORMATION */}

      {hasPersonalInformation && (
        <Section title="Personal Information">

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

            <InfoField
              label="Full Name"
              value={fullName}
            />

            <InfoField
              label="Email"
              value={email}
            />

            <InfoField
              label="Phone"
              value={phone}
            />

            <InfoField
              label="Location"
              value={formatLocation(location)}
            />

          </div>

          {hasLinks && (
            <div className="mt-5 border-t border-stone-100 pt-4">

              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
                Professional Links
              </h4>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {linkedin && (
                  <InfoField
                    label="LinkedIn"
                    value={linkedin}
                  />
                )}

                {github && (
                  <InfoField
                    label="GitHub"
                    value={github}
                  />
                )}

                {portfolio && (
                  <InfoField
                    label="Portfolio - Verify"
                    value={portfolio}
                  />
                )}

                {website && (
                  <InfoField
                    label="Other Links - Verify"
                    value={website}
                  />
                )}

              </div>

            </div>
          )}

        </Section>
      )}

      {/* PROFESSIONAL HEADLINE */}

      {headline && (
        <Section title="Professional Headline">
          <p className="text-sm font-medium leading-7 text-stone-700">
            {headline}
          </p>
        </Section>
      )}

    </div>
  );
}

// ============================================================
// PROCESSING SUMMARY
// ============================================================

function ProcessingSummary({ summary }) {
  if (!summary || typeof summary !== "object") {
    return null;
  }

  const sectionKeys = [
    "skills",
    "qualifications",
    "languages",
    "experience",
  ];

  const sections = sectionKeys
    .filter(
      (key) =>
        summary[key] &&
        typeof summary[key] === "object"
    )
    .map((key) => ({
      key,
      value: summary[key],
    }));

  if (!sections.length) {
    return null;
  }

  return (
    <Section title="Processing Summary">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {sections.map(({ key, value }) => {
          const isExperience = key === "experience";

          const primaryCount = isExperience
            ? value.valid ?? 0
            : value.matched ?? 0;

          const secondaryCount = value.extracted ?? 0;

          const issueCount = isExperience
            ? value.invalid ?? 0
            : value.unmatched ?? 0;

          const reviewCount = isExperience
            ? 0
            : value.review_required ??
              value.suggestions ??
              0;

          return (
            <div
              key={key}
              className="rounded-xl bg-stone-50 p-4"
            >
              <p className="text-xs font-semibold uppercase text-stone-400">
                {key}
              </p>

              <p className="mt-2 text-xl font-bold text-stone-900">
                {primaryCount}

                <span className="ml-1 text-xs font-medium text-stone-400">
                  / {secondaryCount}
                </span>
              </p>

              <p className="mt-2 text-xs text-stone-500">
                {isExperience
                  ? `${issueCount} invalid`
                  : `${issueCount} unmatched`}
              </p>

              {!isExperience && reviewCount > 0 && (
                <p className="mt-1 text-xs text-amber-700">
                  {reviewCount} need review
                </p>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

// ============================================================
// MATCHED MASTER RECORDS
// ============================================================

function MatchedRecords({
  items,
  emptyMessage,
}) {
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
                {formatValue(item.name)}
              </p>

              <p className="mt-1 text-xs text-stone-500">
                Master ID: {formatValue(item.id)}
              </p>
            </div>

            <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-semibold uppercase text-green-700">
              {item.match_type || "Matched"}
            </span>
          </div>

          {Array.isArray(item.matched_raw_values) &&
            item.matched_raw_values.length > 0 && (
              <p className="mt-2 text-xs text-stone-500">
                Extracted as:{" "}
                {item.matched_raw_values.join(", ")}
              </p>
            )}

          {Array.isArray(item.proficiency_details) &&
            item.proficiency_details.length > 0 && (
              <div className="mt-3 space-y-2 border-t border-green-200 pt-2">
                {item.proficiency_details.map(
                  (detail, detailIndex) => (
                    <div key={detailIndex}>
                      <p className="text-xs text-stone-600">
                        Proficiency:{" "}
                        {detail.proficiency_lvl ||
                          "Needs review"}
                      </p>

                      {!detail.proficiency_valid && (
                        <p className="mt-1 text-xs text-amber-700">
                          Unrecognized proficiency level:{" "}
                          {detail.raw_proficiency ||
                            "Not provided"}
                        </p>
                      )}
                    </div>
                  )
                )}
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

function UnmatchedRecords({ items }) {
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <p className="text-sm text-green-700">
        All extracted entries were matched or placed in review suggestions.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div
          key={`${formatValue(item)}-${index}`}
          className="rounded-xl border border-red-100 bg-red-50 p-3"
        >
          <p className="text-sm font-medium text-red-800">
            {formatValue(item)}
          </p>

          <p className="mt-1 text-xs text-red-600">
            No matching master record found.
          </p>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// FUZZY AND AMBIGUOUS SUGGESTIONS
// ============================================================

function Suggestions({ items }) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 border-t border-stone-100 pt-4">
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-amber-700">
        Possible Matches - Review Required
      </h4>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={`${item.raw_value}-${index}`}
            className="rounded-xl border border-amber-200 bg-amber-50 p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-stone-800">
                {item.raw_value}
              </p>

              <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-semibold text-amber-800">
                {getReasonLabel(item.reason)}
              </span>
            </div>

            {Array.isArray(item.suggestions) &&
              item.suggestions.length > 0 && (
                <>
                  <p className="mt-3 text-xs text-stone-500">
                    Suggested master records:
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {item.suggestions.map(
                      (suggestion, suggestionIndex) => (
                        <span
                          key={`${suggestion.id}-${suggestionIndex}`}
                          className="rounded-full border border-amber-100 bg-white px-3 py-1.5 text-xs text-stone-700"
                        >
                          {suggestion.name} (ID:{" "}
                          {suggestion.id})
                        </span>
                      )
                    )}
                  </div>
                </>
              )}

            <p className="mt-3 text-xs text-amber-800">
              This is only a suggestion. It has not been automatically approved.
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// MATCHING SECTION
// ============================================================

function MatchingSection({ title, result }) {
  if (!result) {
    return null;
  }

  const matchedCount = Array.isArray(result.matched)
    ? result.matched.length
    : 0;

  return (
    <Section
      title={title}
      action={
        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
          {matchedCount} matched
        </span>
      }
    >
      <div className="space-y-5">

        {/* MATCHED */}

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-green-700">
            Matched Records
          </h4>

          <MatchedRecords
            items={result.matched}
            emptyMessage="No master records matched."
          />
        </div>

        {/* UNMATCHED */}

        <div className="border-t border-stone-100 pt-4">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-red-700">
            Unmatched Records
          </h4>

          <UnmatchedRecords
            items={result.unmatched}
          />
        </div>

        {/* SUGGESTIONS */}

        <Suggestions
          items={result.suggestions}
        />

      </div>
    </Section>
  );
}

// ============================================================
// PROFESSIONAL SUMMARY
// ============================================================

function ProfessionalSummary({ summary }) {
  const summaryText = getTextValue(summary);

  return (
    <Section title="Professional Summary">
      {summaryText ? (
        <p className="whitespace-pre-wrap text-sm leading-7 text-stone-700">
          {summaryText}
        </p>
      ) : (
        <EmptyState message="No professional summary extracted from the CV." />
      )}
    </Section>
  );
}

// ============================================================
// EXPERIENCE SECTION
// ============================================================

function ExperienceSection({
  items,
  parserData,
}) {
  const processingItems = Array.isArray(items)
    ? items
    : [];

  const parsedItems = getArrayValue(parserData, [
    "experience",
    "experiences",
    "work_experience",
    "employment_history",
  ]);

  const totalItems = Math.max(
    processingItems.length,
    parsedItems.length
  );

  if (totalItems === 0) {
    return (
      <Section title="Work Experience">
        <EmptyState message="No work experience extracted." />
      </Section>
    );
  }

  return (
    <Section title="Work Experience">
      <div className="space-y-3">

        {Array.from({ length: totalItems }, (_, index) => {
          const processedItem =
            processingItems[index] || {};

          const parsedItem =
            parsedItems[index] || {};

          const designation =
            getFirstText(processedItem, [
              "designation",
              "job_title",
              "title",
              "position",
            ]) ||
            getFirstText(parsedItem, [
              "designation",
              "job_title",
              "title",
              "position",
            ]);

          const companyName =
            getFirstText(processedItem, [
              "company_name",
              "company",
              "employer",
            ]) ||
            getFirstText(parsedItem, [
              "company_name",
              "company",
              "employer",
            ]);

          const startDate =
            getFirstText(processedItem, [
              "start_date",
              "from_date",
            ]) ||
            getFirstText(parsedItem, [
              "start_date",
              "from_date",
              "start",
            ]);

          const endDate =
            getFirstText(processedItem, [
              "end_date",
              "to_date",
            ]) ||
            getFirstText(parsedItem, [
              "end_date",
              "to_date",
              "end",
            ]);

          const isCurrent =
            processedItem.is_current ??
            parsedItem.is_current ??
            false;

          const location =
            getFirstValue(parsedItem, [
              "location",
              "address",
            ]) ||
            getFirstValue(processedItem, [
              "location",
              "address",
            ]);

          const responsibilities = getDisplayItems(
            getFirstValue(parsedItem, [
              "responsibilities",
              "responsibility",
              "description",
              "details",
              "duties",
            ]) ||
            getFirstValue(processedItem, [
              "responsibilities",
              "responsibility",
              "description",
              "details",
              "duties",
            ])
          );

          const technologies = getDisplayItems(
            getFirstValue(parsedItem, [
              "technologies",
              "technologies_used",
              "tech_stack",
              "tools_and_technologies",
              "skills",
            ]) ||
            getFirstValue(processedItem, [
              "technologies",
              "technologies_used",
              "tech_stack",
              "tools_and_technologies",
              "skills",
            ])
          );

          const hasValidationStatus =
            typeof processedItem.is_valid === "boolean";

          const isValid = processedItem.is_valid;

          return (
            <div
              key={processedItem.index ?? parsedItem.index ?? index}
              className="rounded-xl bg-stone-50 p-4"
            >

              {/* JOB TITLE AND COMPANY */}

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-stone-900">
                    {designation || "Job title not extracted"}
                  </h4>

                  <p className="mt-1 text-sm text-stone-600">
                    {companyName || "Company not extracted"}
                  </p>
                </div>

                {hasValidationStatus ? (
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-semibold ${
                      isValid
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {isValid ? "Valid" : "Needs Review"}
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-stone-200 px-3 py-1 text-[10px] font-semibold text-stone-600">
                    Extracted
                  </span>
                )}
              </div>

              {/* DATES */}

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoField
                  label="Start Date"
                  value={startDate}
                />

                <InfoField
                  label="End Date"
                  value={
                    endDate ||
                    (isCurrent ? "Present" : null)
                  }
                />
              </div>

              {/* LOCATION */}

              {location && (
                <div className="mt-4">
                  <InfoField
                    label="Location"
                    value={formatLocation(location)}
                  />
                </div>
              )}

              {/* RESPONSIBILITIES */}

              {responsibilities.length > 0 && (
                <div className="mt-4 border-t border-stone-200 pt-4">

                  <h5 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
                    Responsibilities
                  </h5>

                  <ul className="space-y-2">
                    {responsibilities.map(
                      (responsibility, responsibilityIndex) => (
                        <li
                          key={responsibilityIndex}
                          className="flex gap-2 text-sm leading-6 text-stone-600"
                        >
                          <span className="mt-1 text-[#C83214]">
                            •
                          </span>

                          <span>{responsibility}</span>
                        </li>
                      )
                    )}
                  </ul>

                </div>
              )}

              {/* TECHNOLOGIES */}

              {technologies.length > 0 && (
                <div className="mt-4 border-t border-stone-200 pt-4">

                  <h5 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
                    Technologies Used
                  </h5>

                  <StringList items={technologies} />

                </div>
              )}

              {/* VALIDATION ERRORS */}

              {Array.isArray(processedItem.validation_errors) &&
                processedItem.validation_errors.length > 0 && (
                  <div className="mt-4 rounded-lg bg-red-50 p-3">

                    <p className="mb-2 text-xs font-semibold text-red-700">
                      Validation Issues
                    </p>

                    {processedItem.validation_errors.map(
                      (error, errorIndex) => (
                        <p
                          key={errorIndex}
                          className="text-xs text-red-600"
                        >
                          - {formatValue(error)}
                        </p>
                      )
                    )}

                  </div>
                )}

            </div>
          );
        })}

      </div>
    </Section>
  );
}

// ============================================================
// TOTAL EXPERIENCE
// ============================================================

function TotalExperience({ years }) {
  const hasValue =
    years !== null &&
    years !== undefined &&
    years !== "";

  return (
    <Section title="Total Experience">
      <div className="rounded-xl bg-stone-50 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
          Calculated Work Experience
        </p>

        <p className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
          {hasValue ? `${years} years` : "Not available"}
        </p>

        <p className="mt-2 text-xs text-stone-500">
          Calculated from valid work experience dates. Overlapping employment periods are counted only once.
        </p>
      </div>
    </Section>
  );
}

// ============================================================
// MAIN PROCESSED RESULTS
// ============================================================

function ProcessedResults({
  data,
  parserData,
  onClose,
  onReparse,
}) {
  return (
    <div className="space-y-5">

      {/* PROCESSING STATUS */}

      <StatusBanner
        title="CV Processing Completed"
        description="Your CV information has been extracted and compared with JobNest master records."
      />

      {/* PERSONAL INFORMATION AND HEADLINE */}

      <ExtractedProfile
        parserData={parserData}
      />

      {/* PROCESSING SUMMARY */}

      <ProcessingSummary
        summary={data.processing_summary}
      />

      {/* PROFESSIONAL SUMMARY */}

      <ProfessionalSummary
        summary={
          data.summary ??
          getFirstValue(parserData, [
            "professional_summary",
            "summary",
          ])
        }
      />

      {/* SKILLS */}

      <MatchingSection
        title="Skills Matching"
        result={data.skills}
      />

      {/* QUALIFICATIONS */}

      <MatchingSection
        title="Qualifications Matching"
        result={data.qualifications}
      />

      {/* LANGUAGES */}

      <MatchingSection
        title="Languages Matching"
        result={data.languages}
      />

      {/* WORK EXPERIENCE */}

      <ExperienceSection
        items={data.experience}
        parserData={parserData}
      />

      {/* TOTAL EXPERIENCE */}

      <TotalExperience
        years={
          data.total_experience_years ??
          parserData.total_experience_years
        }
      />

      {/* FOOTER */}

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

      {/* DATABASE STATUS */}

      <StatusBanner
        variant="warning"
        title="Database Saving Not Completed"
        description="Your CV information has been processed but has not been saved to your candidate profile. Saving will happen through the separate confirmation API."
      />

    </div>
  );
}

// ============================================================
// MAIN CV PARSER MODAL
// ============================================================

export default function CVParserModal({
  resume,
  onClose,
}) {
  const [status, setStatus] = useState("idle");
  const [stage, setStage] = useState("");

  // Processed data returned by CV Processing API.
  const [processedData, setProcessedData] = useState(null);

  // Original extracted data returned by CV Parser API.
  const [parsedData, setParsedData] = useState(null);

  const [parserCompleted, setParserCompleted] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  // ==========================================================
  // PARSE CV + PROCESS CV
  // ==========================================================

  const handleParseCV = useCallback(async () => {
    setStatus("loading");
    setStage("Parsing your CV...");

    setErrorMessage("");
    setParserCompleted(false);

    setProcessedData(null);
    setParsedData(null);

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

      // ------------------------------------------------------
      // STEP 1: CALL CV PARSER API
      // ------------------------------------------------------

      const parserResponse = await fetch(
        `${PARSER_API}/${resume.resume_id}/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const parserResult = await parserResponse
        .json()
        .catch(() => null);

      if (!parserResult) {
        throw new Error(
          `CV Parser returned an invalid response (${parserResponse.status}).`
        );
      }

      if (
        !parserResponse.ok ||
        !parserResult.success
      ) {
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

      // Preserve original parser response for frontend display.
      setParsedData(extractedData);
      setParserCompleted(true);

      // ------------------------------------------------------
      // STEP 2: SEND PARSER JSON TO PROCESSING API
      // ------------------------------------------------------

      setStage(
        "Matching skills, qualifications and languages..."
      );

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

      const processingResult = await processingResponse
        .json()
        .catch(() => null);

      if (!processingResult) {
        throw new Error(
          `CV Processing API returned an invalid response (${processingResponse.status}).`
        );
      }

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

      const resultData = processingResult.data;

      if (
        !resultData ||
        typeof resultData !== "object" ||
        Array.isArray(resultData)
      ) {
        throw new Error(
          "CV Processing API returned an invalid response."
        );
      }

      // ------------------------------------------------------
      // STEP 3: DISPLAY PROCESSED RESULTS
      // ------------------------------------------------------

      setProcessedData(resultData);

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

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-[#F7F6F4] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >

        {/* HEADER */}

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
            className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-xl text-stone-600 hover:bg-stone-200"
          >
            &times;
          </button>
        </header>

        {/* BODY */}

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
                JobNest will extract and process your personal information,
                professional headline, skills, qualifications, languages,
                professional summary and work experience.
              </p>

              <div className="mx-auto mt-6 max-w-md rounded-xl border border-stone-200 bg-white p-4 text-left">

                <p className="text-xs font-medium uppercase tracking-wide text-stone-400">
                  Selected Resume
                </p>

                <p className="mt-2 break-all text-sm font-semibold text-stone-800">
                  {formatValue(resume?.file_name)}
                </p>

                <p className="mt-1 text-xs text-stone-400">
                  Resume ID:{" "}
                  {formatValue(resume?.resume_id)}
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

              {parserCompleted && (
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
                    setParserCompleted(false);
                    setParsedData(null);
                    setProcessedData(null);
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
              parserData={parsedData}
              onClose={onClose}
              onReparse={handleParseCV}
            />
          )}

        </div>
      </div>
    </div>
  );
}