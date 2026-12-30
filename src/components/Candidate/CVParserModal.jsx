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

function getTextValue(value) {
  if (value === null || value === undefined || value === "") {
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
    return value.map(getTextValue).filter(Boolean).join(", ") || null;
  }

  if (typeof value === "object") {
    const possibleValue =
      value.content ??
      value.text ??
      value.value ??
      value.name ??
      value.label;

    return possibleValue !== undefined
      ? getTextValue(possibleValue)
      : null;
  }

  return null;
}

function getArray(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.content)) {
    return value.content;
  }

  if (Array.isArray(value?.items)) {
    return value.items;
  }

  return [];
}

function getDisplayItems(value) {
  return getArray(value)
    .map((item) => {
      if (typeof item === "string" || typeof item === "number") {
        return String(item);
      }

      if (item && typeof item === "object") {
        return (
          getTextValue(item.text) ||
          getTextValue(item.description) ||
          getTextValue(item.name) ||
          getTextValue(item.value) ||
          getTextValue(item.content) ||
          ""
        );
      }

      return "";
    })
    .filter(Boolean);
}

function formatLocation(value) {
  if (!value) return "Not extracted";

  if (typeof value !== "object") {
    return getTextValue(value) || "Not extracted";
  }

  if (value.raw) {
    return value.raw;
  }

  const parts = [
    value.address,
    value.city,
    value.state,
    value.province,
    value.country,
  ]
    .map(getTextValue)
    .filter(Boolean);

  return parts.length ? parts.join(", ") : "Not extracted";
}

function formatDate(value) {
  if (!value) return "Not extracted";

  if (String(value).toLowerCase() === "present") {
    return "Present";
  }

  return String(value);
}

// ============================================================
// REUSABLE UI
// ============================================================

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5">
      <h3 className="mb-4 text-base font-semibold text-stone-900">
        {title}
      </h3>

      {children}
    </section>
  );
}

function EmptyState({ message = "No information extracted." }) {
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
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700"
        >
          {item}
        </span>
      ))}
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
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    error: "border-red-200 bg-red-50 text-red-900",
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
// PERSONAL INFORMATION
// ============================================================

function ExtractedProfile({ parserData }) {
  const personal = parserData?.personal_information || {};
  const links = personal.links || {};

  const fullName =
    personal.full_name ||
    [personal.first_name, personal.last_name]
      .filter(Boolean)
      .join(" ");

  const emails = getArray(personal.emails);
  const phones = getArray(personal.phones);

  const email = personal.email || emails[0];
  const phone = personal.phone || phones[0];

  const location = formatLocation(personal.location);

  return (
    <div className="space-y-5">
      <Section title="Personal Information">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <InfoField label="Full Name" value={fullName} />
          <InfoField label="Email" value={email} />
          <InfoField label="Phone" value={phone} />
          <InfoField label="Location" value={location} />
          <InfoField label="Date of Birth" value={personal.date_of_birth} />
          <InfoField label="Nationality" value={personal.nationality} />
        </div>

        <div className="mt-5 border-t border-stone-100 pt-4">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
            Professional Links
          </h4>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoField label="LinkedIn" value={links.linkedin} />
            <InfoField label="GitHub" value={links.github} />

            <InfoField
              label="Portfolio - Verify"
              value={links.portfolio}
            />

            <div>
              <InfoField
                label="Other Links - Verify"
                value={null}
              />

              <StringList
                items={getDisplayItems(links.other)}
                emptyMessage="No other links extracted."
              />
            </div>
          </div>
        </div>
      </Section>

      {personal.headline && (
        <Section title="Professional Headline">
          <p className="text-sm leading-7 text-stone-700">
            {personal.headline}
          </p>
        </Section>
      )}
    </div>
  );
}

// ============================================================
// PROFESSIONAL SUMMARY
// ============================================================

function ProfessionalSummary({ summary }) {
  return (
    <Section title="Professional Summary">
      {summary ? (
        <p className="whitespace-pre-wrap text-sm leading-7 text-stone-700">
          {summary}
        </p>
      ) : (
        <EmptyState message="No professional summary extracted." />
      )}
    </Section>
  );
}

// ============================================================
// SKILLS
// ============================================================

function SkillsSection({ skills }) {
  const technicalSkills = getDisplayItems(skills?.technical_skills);
  const softSkills = getDisplayItems(skills?.soft_skills);
  const tools = getDisplayItems(skills?.tools_and_technologies);
  const allSkills = getDisplayItems(skills?.all_skills);

  return (
    <div className="space-y-5">
      <Section title="Extracted Skills">
        <div className="space-y-5">
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
              Technical Skills ({technicalSkills.length})
            </h4>

            <StringList
              items={technicalSkills}
              emptyMessage="No technical skills extracted."
            />
          </div>

          <div className="border-t border-stone-100 pt-4">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
              Soft Skills ({softSkills.length})
            </h4>

            <StringList
              items={softSkills}
              emptyMessage="No soft skills extracted."
            />
          </div>

          <div className="border-t border-stone-100 pt-4">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
              Tools & Technologies ({tools.length})
            </h4>

            <StringList
              items={tools}
              emptyMessage="No tools or technologies extracted."
            />
          </div>

          <div className="border-t border-stone-100 pt-4">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
              All Extracted Skills ({allSkills.length})
            </h4>

            <StringList
              items={allSkills}
              emptyMessage="No combined skills extracted."
            />
          </div>
        </div>
      </Section>
    </div>
  );
}

// ============================================================
// EDUCATION
// ============================================================

function EducationSection({ items }) {
  if (!items.length) {
    return (
      <Section title="Qualifications & Education">
        <EmptyState message="No education information extracted." />
      </Section>
    );
  }

  return (
    <Section title="Qualifications & Education">
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl bg-stone-50 p-4"
          >
            <h4 className="text-sm font-semibold text-stone-900">
              {[item.degree, item.field_of_study]
                .filter(Boolean)
                .join(" ")}
            </h4>

            <p className="mt-1 text-sm text-stone-600">
              {item.institution || "Institution not extracted"}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoField label="Location" value={item.location} />

              <InfoField
                label="Duration"
                value={
                  item.start_date || item.end_date
                    ? `${item.start_date || "N/A"} - ${item.end_date || "N/A"}`
                    : null
                }
              />

              <InfoField label="Grade" value={item.grade} />
            </div>

            {item.description && (
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-stone-600">
                {item.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

// ============================================================
// LANGUAGES
// ============================================================

function LanguagesSection({ items }) {
  if (!items.length) {
    return (
      <Section title="Languages">
        <EmptyState message="No languages extracted." />
      </Section>
    );
  }

  return (
    <Section title="Languages">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl bg-stone-50 p-4"
          >
            <InfoField
              label="Language"
              value={item.language}
            />

            <div className="mt-3">
              <InfoField
                label="Proficiency"
                value={item.proficiency}
              />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

// ============================================================
// WORK EXPERIENCE
// ============================================================

function ExperienceSection({ items }) {
  if (!items.length) {
    return (
      <Section title="Work Experience">
        <EmptyState message="No work experience extracted." />
      </Section>
    );
  }

  return (
    <Section title="Work Experience">
      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl bg-stone-50 p-4"
          >
            <div>
              <h4 className="text-sm font-semibold text-stone-900">
                {item.job_title || item.position || "Job title not extracted"}
              </h4>

              <p className="mt-1 text-sm text-stone-600">
                {item.company || "Company not extracted"}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoField
                label="Start Date"
                value={item.start_date}
              />

              <InfoField
                label="End Date"
                value={formatDate(item.end_date)}
              />

              <InfoField
                label="Location"
                value={item.location}
              />

              <InfoField
                label="Duration"
                value={
                  item.duration_months !== null &&
                  item.duration_months !== undefined
                    ? `${item.duration_months} months`
                    : null
                }
              />
            </div>

            {item.responsibilities?.length > 0 && (
              <div className="mt-4 border-t border-stone-200 pt-4">
                <h5 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
                  Responsibilities
                </h5>

                <ul className="space-y-2">
                  {item.responsibilities.map(
                    (responsibility, responsibilityIndex) => (
                      <li
                        key={responsibilityIndex}
                        className="flex gap-2 text-sm leading-6 text-stone-600"
                      >
                        <span className="text-[#C83214]">•</span>
                        <span>{responsibility}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

            {item.technologies?.length > 0 && (
              <div className="mt-4 border-t border-stone-200 pt-4">
                <h5 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
                  Technologies Used
                </h5>

                <StringList
                  items={getDisplayItems(item.technologies)}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

// ============================================================
// TOTAL EXPERIENCE
// ============================================================

function TotalExperience({ years }) {
  return (
    <Section title="Total Experience">
      <div className="rounded-xl bg-stone-50 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
          Parser Calculated Experience
        </p>

        <p className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
          {years !== null && years !== undefined
            ? `${years} years`
            : "Not available"}
        </p>
      </div>
    </Section>
  );
}

// ============================================================
// PROJECTS
// ============================================================

function ProjectsSection({ items }) {
  if (!items.length) {
    return (
      <Section title="Projects">
        <EmptyState message="No projects extracted." />
      </Section>
    );
  }

  return (
    <Section title="Projects">
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl bg-stone-50 p-4"
          >
            <h4 className="text-sm font-semibold text-stone-900">
              {item.name || "Project name not extracted"}
            </h4>

            {item.description && (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-stone-600">
                {item.description}
              </p>
            )}

            {item.technologies?.length > 0 && (
              <div className="mt-4">
                <h5 className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-400">
                  Technologies
                </h5>

                <StringList
                  items={getDisplayItems(item.technologies)}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

// ============================================================
// CERTIFICATIONS
// ============================================================

function CertificationsSection({ items }) {
  if (!items.length) {
    return (
      <Section title="Certifications">
        <EmptyState message="No certifications extracted." />
      </Section>
    );
  }

  return (
    <Section title="Certifications">
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl bg-stone-50 p-4"
          >
            <h4 className="text-sm font-semibold text-stone-900">
              {item.name || "Certification name not extracted"}
            </h4>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoField label="Issuer" value={item.issuer} />
              <InfoField label="Issue Date" value={item.issue_date} />
              <InfoField label="Expiry Date" value={item.expiry_date} />
              <InfoField label="Credential ID" value={item.credential_id} />
            </div>

            {item.url && (
              <div className="mt-3">
                <InfoField
                  label="URL - Verify"
                  value={item.url}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

// ============================================================
// PARSER METADATA
// ============================================================

function ParserMetadata({ metadata }) {
  if (!metadata) return null;

  return (
    <Section title="Parser Information">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InfoField
          label="Parser Version"
          value={metadata.parser_version}
        />

        <InfoField
          label="File Type"
          value={metadata.file_type}
        />

        <InfoField
          label="Page Count"
          value={metadata.page_count}
        />

        <InfoField
          label="OCR Used"
          value={metadata.ocr_used ? "Yes" : "No"}
        />
      </div>

      {metadata.methods_used?.length > 0 && (
        <div className="mt-5 border-t border-stone-100 pt-4">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
            Methods Used
          </h4>

          <StringList items={metadata.methods_used} />
        </div>
      )}

      {metadata.warnings?.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h4 className="mb-2 text-sm font-semibold text-amber-800">
            Parser Warnings
          </h4>

          {metadata.warnings.map((warning, index) => (
            <p key={index} className="text-sm text-amber-700">
              {formatValue(warning)}
            </p>
          ))}
        </div>
      )}

      {metadata.errors?.length > 0 && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <h4 className="mb-2 text-sm font-semibold text-red-800">
            Parser Errors
          </h4>

          {metadata.errors.map((error, index) => (
            <p key={index} className="text-sm text-red-700">
              {formatValue(error)}
            </p>
          ))}
        </div>
      )}
    </Section>
  );
}

// ============================================================
// STEP 2: MATCHING UI
// ============================================================

function MatchingStep({
  status,
  data,
  error,
  onMatch,
}) {
  return (
    <Section title="Step 2 — Match with JobNest">
      <div className="space-y-4">

        {/* MATCHING NOT STARTED */}

        {status === "idle" && (
          <>
            <StatusBanner
              variant="warning"
              title="Matching Not Started"
              description="Your extracted CV information is ready. Start matching to compare skills, qualifications and languages with JobNest master records."
            />

            <button
              type="button"
              onClick={onMatch}
              className="w-full rounded-xl bg-[#281E1C] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#44332F]"
            >
              Match with JobNest
            </button>
          </>
        )}

        {/* MATCHING LOADING */}

        {status === "loading" && (
          <div className="flex flex-col items-center rounded-xl bg-stone-50 py-10 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-[#C83214]" />

            <h4 className="mt-4 text-sm font-semibold text-stone-900">
              Matching CV Information...
            </h4>

            <p className="mt-2 text-sm text-stone-500">
              Comparing extracted information with JobNest master records.
            </p>

            <p className="mt-2 text-xs text-stone-400">
              Please do not close this window.
            </p>
          </div>
        )}

        {/* MATCHING ERROR */}

        {status === "error" && (
          <>
            <StatusBanner
              variant="error"
              title="Matching Failed"
              description={error || "Unable to match CV information."}
            />

            <button
              type="button"
              onClick={onMatch}
              className="w-full rounded-xl bg-[#281E1C] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#44332F]"
            >
              Retry Matching
            </button>
          </>
        )}

        {/* MATCHING SUCCESS */}

        {status === "success" && (
          <>
            <StatusBanner
              variant="success"
              title="CV Matching Completed"
              description="Your extracted information has been compared with JobNest master records."
            />

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h4 className="text-sm font-semibold text-stone-800">
                  Matching API Response
                </h4>

                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                  Completed
                </span>
              </div>

              <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-white p-4 text-xs leading-6 text-stone-700">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>

            <p className="text-xs leading-5 text-stone-500">
              Review the matching results before proceeding to the
              confirmation and database-saving step.
            </p>
          </>
        )}

      </div>
    </Section>
  );
}

// ============================================================
// PARSER RESULTS
// ============================================================

function ParserResults({
  data,
  onClose,
  onReparse,
  onMatch,
  matchingStatus,
  matchingData,
  matchingError,
}) {
  return (
    <div className="space-y-5">
      <StatusBanner
        title="CV Parsing Completed"
        description="Your resume information has been extracted. Review the extracted information before proceeding to the matching step."
      />

      <ExtractedProfile parserData={data} />

      <ProfessionalSummary summary={data.summary} />

      <SkillsSection skills={data.skills || {}} />

      <EducationSection items={getArray(data.education)} />

      <LanguagesSection items={getArray(data.languages)} />

      <ExperienceSection items={getArray(data.experience)} />

      <TotalExperience years={data.total_experience_years} />

      <ProjectsSection items={getArray(data.projects)} />

      <CertificationsSection
        items={getArray(data.certifications)}
      />

      <ParserMetadata metadata={data.metadata} />

      {/* STEP 2 */}

      <MatchingStep
        status={matchingStatus}
        data={matchingData}
        error={matchingError}
        onMatch={onMatch}
      />

      {/* STEP 3 STATUS */}

      <StatusBanner
        variant="warning"
        title="Database Saving Not Completed"
        description="No candidate profile information has been saved or updated. Database saving will happen through a separate confirmation step."
      />

      {/* ACTION BUTTONS */}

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
  // STEP 1 STATES

  const [status, setStatus] = useState("idle");
  const [parsedData, setParsedData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // STEP 2 STATES

  const [matchingStatus, setMatchingStatus] = useState("idle");
  const [matchingData, setMatchingData] = useState(null);
  const [matchingError, setMatchingError] = useState("");

  // ==========================================================
  // STEP 1: RUN CV PARSER
  // ==========================================================

  const handleParseCV = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    setParsedData(null);

    // Reset matching whenever parser runs again.

    setMatchingStatus("idle");
    setMatchingData(null);
    setMatchingError("");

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

      const response = await fetch(
        `${PARSER_API}/${resume.resume_id}/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json().catch(() => null);

      if (!result) {
        throw new Error(
          `CV Parser returned an invalid response (${response.status}).`
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
          result.error ||
          "Unable to parse this CV."
        );
      }

      const extractedData = result.data;

      if (
        !extractedData ||
        typeof extractedData !== "object" ||
        Array.isArray(extractedData)
      ) {
        throw new Error("CV Parser returned invalid data.");
      }

      setParsedData(extractedData);
      setStatus("success");

    } catch (error) {
      setErrorMessage(
        error.message ||
        "Something went wrong while parsing your CV."
      );

      setStatus("error");
    }
  }, [resume?.resume_id]);

  // ==========================================================
  // STEP 2: MATCH WITH JOBNEST
  // ==========================================================

  const handleMatchCV = useCallback(async () => {
    if (!parsedData) {
      setMatchingError("Parsed CV data is not available.");
      setMatchingStatus("error");
      return;
    }

    setMatchingStatus("loading");
    setMatchingError("");
    setMatchingData(null);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      const response = await fetch(PROCESSING_API, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        // Send the complete extracted parser data.
        // This request is for matching only, not saving.

        body: JSON.stringify(parsedData),
      });

      const result = await response.json().catch(() => null);

      if (!result) {
        throw new Error(
          `Matching API returned an invalid response (${response.status}).`
        );
      }

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message ||
          result.error ||
          result.detail ||
          "Unable to match CV information."
        );
      }

      setMatchingData(result);
      setMatchingStatus("success");

    } catch (error) {
      setMatchingError(
        error.message ||
        "Something went wrong while matching CV information."
      );

      setMatchingStatus("error");
    }
  }, [parsedData]);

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
              CV Parser
            </h2>

            <p className="mt-1 text-sm text-stone-500">
              Extract and match information from your uploaded resume.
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
                Run CV Parser?
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-stone-500">
                JobNest will extract personal information, professional
                summary, skills, education, languages, work experience,
                projects and certifications from your resume.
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
                  Run CV Parser
                </button>
              </div>
            </div>
          )}

          {/* STEP 1 LOADING */}

          {status === "loading" && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-stone-200 border-t-[#C83214]" />

              <h3 className="mt-6 text-lg font-semibold text-stone-900">
                Parsing your CV...
              </h3>

              <p className="mt-2 text-sm text-stone-500">
                Extracting information from your resume.
              </p>

              <p className="mt-2 text-xs text-stone-400">
                Please wait. Do not close this window.
              </p>
            </div>
          )}

          {/* STEP 1 ERROR */}

          {status === "error" && (
            <div className="mx-auto max-w-xl py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
                !
              </div>

              <h3 className="mt-4 text-lg font-semibold text-stone-900">
                CV Parsing Failed
              </h3>

              <p className="mt-2 break-words text-sm text-red-600">
                {errorMessage}
              </p>

              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setErrorMessage("");
                    setParsedData(null);

                    setMatchingStatus("idle");
                    setMatchingData(null);
                    setMatchingError("");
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

          {/* SUCCESS: STEP 1 + STEP 2 */}

          {status === "success" && parsedData && (
            <ParserResults
              data={parsedData}
              onClose={onClose}
              onReparse={handleParseCV}
              onMatch={handleMatchCV}
              matchingStatus={matchingStatus}
              matchingData={matchingData}
              matchingError={matchingError}
            />
          )}
        </div>
      </div>
    </div>
  );
}