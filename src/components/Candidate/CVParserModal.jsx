"use client";

import { useCallback, useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const PARSER_API = `${API_BASE_URL}/api/ai/parse-cv`;
const PROCESSING_API = `${API_BASE_URL}/api/dashboards/candidate/cv-processing/`;
const CONFIRM_API = `${API_BASE_URL}/api/dashboards/candidate/cv-processing/confirm/`;

const PROFICIENCY_OPTIONS = [
  { value: "basic", label: "Basic" },
  { value: "intermediate", label: "Intermediate" },
  { value: "fluent", label: "Fluent" },
  { value: "native", label: "Native" },
];

// ============================================================
// GENERAL HELPERS
// ============================================================

function getArray(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.content)) return value.content;
  if (Array.isArray(value?.items)) return value.items;
  return [];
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

  if (value.raw) return value.raw;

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

function normalizeKey(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeProficiency(value) {
  const normalized = normalizeKey(value);

  const aliases = {
    basic: "basic",
    beginner: "basic",
    elementary: "basic",

    intermediate: "intermediate",
    conversational: "intermediate",

    fluent: "fluent",
    advanced: "fluent",
    proficient: "fluent",
    professional: "fluent",

    native: "native",
    "native or bilingual": "native",
    "mother tongue": "native",
  };

  return aliases[normalized] || "";
}

function mergeMasterOptions(allOptions, suggestionOptions = []) {
  const result = [];
  const seen = new Set();

  [...getArray(allOptions), ...getArray(suggestionOptions)].forEach(
    (item) => {
      if (!item || item.id === undefined || item.id === null) return;

      const id = Number(item.id);

      if (!Number.isInteger(id) || id <= 0 || seen.has(id)) return;

      seen.add(id);

      result.push({
        id,
        name: String(item.name || ""),
      });
    }
  );

  return result;
}

function getSuggestionsForRawValue(suggestions, rawValue) {
  return getArray(suggestions).find(
    (item) => normalizeKey(item.raw_value) === normalizeKey(rawValue)
  );
}

// ============================================================
// API HELPERS
// ============================================================

async function readApiResponse(response, apiName) {
  const result = await response.json().catch(() => null);

  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result)
  ) {
    throw new Error(
      `${apiName} returned an invalid response (${response.status}).`
    );
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
      result.error ||
      result.detail ||
      `${apiName} failed.`
    );
  }

  return result;
}

async function requestParser(resumeId, token) {
  const response = await fetch(
    `${PARSER_API}/${resumeId}/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result = await readApiResponse(response, "CV Parser");

  if (
    !result.data ||
    typeof result.data !== "object" ||
    Array.isArray(result.data)
  ) {
    throw new Error("CV Parser returned invalid extracted data.");
  }

  return result.data;
}

async function requestMatching(parsedData, token) {
  const response = await fetch(PROCESSING_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(parsedData),
  });

  const result = await readApiResponse(response, "JobNest Matching");

  if (
    !result.data ||
    typeof result.data !== "object" ||
    Array.isArray(result.data)
  ) {
    throw new Error(
      "Matching API did not return the expected processed data."
    );
  }

  return result;
}

async function requestConfirmation(payload, token) {
  const response = await fetch(CONFIRM_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  return readApiResponse(response, "Confirm and Save");
}

// ============================================================
// INITIAL REVIEW DATA
// ============================================================

function getParsedLanguageDetails(parserData, languageName) {
  return getArray(parserData?.languages).find((item) => {
    const name =
      typeof item === "string"
        ? item
        : item?.language || item?.name;

    return normalizeKey(name) === normalizeKey(languageName);
  }) || null;
}

function getValidMasterIds(records) {
  const ids = getArray(records)
    .map((item) => Number(item.id))
    .filter((id) => Number.isInteger(id) && id > 0);

  return [...new Set(ids)];
}

function createInitialReviewData(processedData, parserData) {
  const matchedSkills = getArray(processedData?.skills?.matched);

  const matchedQualifications = getArray(
    processedData?.qualifications?.matched
  );

  const matchedLanguages = getArray(
    processedData?.languages?.matched
  );

  const unmatchedSkills = getArray(
    processedData?.skills?.unmatched
  );

  const unmatchedQualifications = getArray(
    processedData?.qualifications?.unmatched
  );

  const unmatchedLanguages = getArray(
    processedData?.languages?.unmatched
  );

  // MATCHED LANGUAGES

  const selectedLanguages = matchedLanguages.map((item) => {
    const details =
      item.proficiency_details &&
      typeof item.proficiency_details === "object" &&
      !Array.isArray(item.proficiency_details)
        ? item.proficiency_details
        : getArray(item.proficiency_details)[0] || {};

    return {
      lang_id: Number(item.id),
      name: item.name,
      proficiency_lvl:
        details.proficiency_lvl ||
        details.proficiency_level ||
        normalizeProficiency(details.raw_proficiency) ||
        "",
      selected: true,
    };
  });

  // UNMATCHED LANGUAGES

  const unmatchedLanguageSelections = {};

  unmatchedLanguages.forEach((rawValue) => {
    const parsedLanguage = getParsedLanguageDetails(
      parserData,
      rawValue
    );

    const rawProficiency =
      parsedLanguage && typeof parsedLanguage === "object"
        ? parsedLanguage.proficiency || parsedLanguage.level || ""
        : "";

    unmatchedLanguageSelections[rawValue] = {
      lang_id: "",
      proficiency_lvl: normalizeProficiency(rawProficiency),
    };
  });

  // EXPERIENCE

  const experiences = getArray(processedData?.experience).map(
    (item, index) => ({
      ...item,
      index,
      selected: Boolean(item.is_valid),
      company_name: item.company_name || "",
      designation: item.designation || "",
      start_date: item.start_date || "",
      end_date: item.end_date || "",
      is_current: Boolean(item.is_current || !item.end_date),
    })
  );

  return {
    selectedSkillIds: getValidMasterIds(matchedSkills),

    selectedQualificationIds: getValidMasterIds(
      matchedQualifications
    ),

    unmatchedSkillSelections: Object.fromEntries(
      unmatchedSkills.map((item) => [item, ""])
    ),

    unmatchedQualificationSelections: Object.fromEntries(
      unmatchedQualifications.map((item) => [item, ""])
    ),

    selectedLanguages,

    unmatchedLanguageSelections,

    experiences,

    professionalSummary: processedData?.summary || "",
  };
}

// ============================================================
// MANUAL / SEMI-AUTOMATIC CONFIRMATION PAYLOAD
// ============================================================

function buildConfirmationPayload(reviewData) {
  const skillIds = new Set(
    reviewData.selectedSkillIds.map(Number)
  );

  Object.values(
    reviewData.unmatchedSkillSelections
  ).forEach((value) => {
    if (value) skillIds.add(Number(value));
  });

  const qualificationIds = new Set(
    reviewData.selectedQualificationIds.map(Number)
  );

  Object.values(
    reviewData.unmatchedQualificationSelections
  ).forEach((value) => {
    if (value) qualificationIds.add(Number(value));
  });

  // LANGUAGES

  const languageMap = new Map();

  reviewData.selectedLanguages
    .filter((item) => item.selected)
    .forEach((item) => {
      languageMap.set(Number(item.lang_id), {
        lang_id: Number(item.lang_id),
        proficiency_lvl: item.proficiency_lvl,
      });
    });

  Object.values(
    reviewData.unmatchedLanguageSelections
  ).forEach((item) => {
    if (!item.lang_id) return;

    const languageId = Number(item.lang_id);

    if (!languageMap.has(languageId)) {
      languageMap.set(languageId, {
        lang_id: languageId,
        proficiency_lvl: item.proficiency_lvl,
      });
    }
  });

  const languages = Array.from(languageMap.values());

  for (const item of languages) {
    if (
      !PROFICIENCY_OPTIONS.some(
        (option) => option.value === item.proficiency_lvl
      )
    ) {
      throw new Error(
        "Please select a valid proficiency level for every selected language."
      );
    }
  }

  // EXPERIENCE

  const experiences = reviewData.experiences
    .filter((item) => item.selected)
    .map((item, index) => {
      const companyName = String(
        item.company_name || ""
      ).trim();

      const designation = String(
        item.designation || ""
      ).trim();

      if (!companyName || !designation || !item.start_date) {
        throw new Error(
          `Please complete the company, designation and start date in selected experience record ${index + 1}.`
        );
      }

      return {
        company_name: companyName,
        designation,
        start_date: item.start_date,
        end_date: item.is_current
          ? null
          : item.end_date || null,
        is_valid: true,
      };
    });

  return {
    skills: Array.from(skillIds),
    qualifications: Array.from(qualificationIds),
    languages,
    experience: experiences,
    professional_summary: String(
      reviewData.professionalSummary || ""
    ).trim(),
  };
}

// ============================================================
// AUTOMATIC CONFIRMATION PAYLOAD
// ============================================================

function getAutomaticLanguageProficiency(item, parserData) {
  const details =
    item.proficiency_details &&
    typeof item.proficiency_details === "object" &&
    !Array.isArray(item.proficiency_details)
      ? item.proficiency_details
      : getArray(item.proficiency_details)[0] || {};

  if (details.valid === false) {
    return "";
  }

  let proficiency =
    normalizeProficiency(details.proficiency_lvl) ||
    normalizeProficiency(details.proficiency_level) ||
    normalizeProficiency(details.raw_proficiency) ||
    normalizeProficiency(details.proficiency);

  if (proficiency) return proficiency;

  const candidates = [
    ...getArray(item.matched_raw_values),
    item.name,
  ];

  for (const candidate of candidates) {
    const parsed = getParsedLanguageDetails(
      parserData,
      candidate
    );

    if (!parsed || typeof parsed !== "object") continue;

    proficiency =
      normalizeProficiency(parsed.proficiency) ||
      normalizeProficiency(parsed.level);

    if (proficiency) return proficiency;
  }

  return "";
}

function buildAutomaticConfirmationPayload(processedData, parserData) {
  // Only matched skills are included.

  const skills = getValidMasterIds(
    processedData?.skills?.matched
  );

  // Only matched qualifications are included.

  const qualifications = getValidMasterIds(
    processedData?.qualifications?.matched
  );

  // Only matched languages with valid proficiency are included.

  const languageMap = new Map();

  getArray(processedData?.languages?.matched).forEach((item) => {
    const languageId = Number(item.id);

    if (!Number.isInteger(languageId) || languageId <= 0) {
      return;
    }

    const proficiency = getAutomaticLanguageProficiency(
      item,
      parserData
    );

    if (
      !PROFICIENCY_OPTIONS.some(
        (option) => option.value === proficiency
      )
    ) {
      return;
    }

    languageMap.set(languageId, {
      lang_id: languageId,
      proficiency_lvl: proficiency,
    });
  });

  const languages = Array.from(languageMap.values());

  // Only valid experience records are included.

  const experienceMap = new Map();

  getArray(processedData?.experience).forEach((item) => {
    if (item.is_valid !== true) return;

    const companyName = String(
      item.company_name || ""
    ).trim();

    const designation = String(
      item.designation || ""
    ).trim();

    const startDate = String(
      item.start_date || ""
    ).trim();

    if (!companyName || !designation || !startDate) {
      return;
    }

    const experience = {
      company_name: companyName,
      designation,
      start_date: startDate,
      end_date: item.is_current
        ? null
        : item.end_date || null,
      is_valid: true,
    };

    const uniqueKey = [
      companyName.toLowerCase(),
      designation.toLowerCase(),
      startDate,
      experience.end_date || "present",
    ].join("|");

    experienceMap.set(uniqueKey, experience);
  });

  return {
    skills,
    qualifications,
    languages,
    experience: Array.from(experienceMap.values()),
    professional_summary: String(
      processedData?.summary || parserData?.summary || ""
    ).trim(),
  };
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

function EmptyState({
  message = "No information extracted.",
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

function ReviewCheckbox({ checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 accent-[#281E1C]"
      />

      <span className="min-w-0 flex-1">
        {children}
      </span>
    </label>
  );
}

// ============================================================
// SEARCHABLE MASTER SELECT
// ============================================================

function SearchableMasterSelect({
  options,
  selectedId,
  onSelect,
  placeholder = "Search existing master records...",
}) {
  const selectedOption = options.find(
    (item) => String(item.id) === String(selectedId)
  );

  const [query, setQuery] = useState(
    selectedOption?.name || ""
  );

  const [open, setOpen] = useState(false);

  useEffect(() => {
    setQuery(selectedOption?.name || "");
  }, [selectedOption?.id, selectedOption?.name]);

  const filteredOptions = options
    .filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 10);

  return (
    <div className="relative">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          placeholder={
            options.length
              ? placeholder
              : "No master options available"
          }
          disabled={options.length === 0}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            onSelect(null);
            setOpen(true);
          }}
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 outline-none focus:border-stone-500 disabled:bg-stone-100"
        />

        {selectedId && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              onSelect(null);
              setOpen(false);
            }}
            className="rounded-xl border border-stone-300 px-3 text-sm text-stone-600 hover:bg-stone-100"
            aria-label="Clear selection"
          >
            Clear
          </button>
        )}
      </div>

      {open && options.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border border-stone-200 bg-white p-1 shadow-xl">
          {filteredOptions.length ? (
            filteredOptions.map((option) => (
              <button
                type="button"
                key={option.id}
                onClick={() => {
                  setQuery(option.name);
                  onSelect(option);
                  setOpen(false);
                }}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-100"
              >
                {option.name}
              </button>
            ))
          ) : (
            <p className="px-3 py-3 text-xs text-stone-400">
              No matching master record found.
            </p>
          )}
        </div>
      )}

      {open && (
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-20 cursor-default"
          aria-label="Close dropdown"
        />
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

  const email =
    personal.email || getArray(personal.emails)[0];

  const phone =
    personal.phone || getArray(personal.phones)[0];

  return (
    <Section title="Personal Information">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <InfoField label="Full Name" value={fullName} />
        <InfoField label="Email" value={email} />
        <InfoField label="Phone" value={phone} />

        <InfoField
          label="Location"
          value={formatLocation(personal.location)}
        />

        <InfoField
          label="Date of Birth"
          value={personal.date_of_birth}
        />

        <InfoField
          label="Nationality"
          value={personal.nationality}
        />
      </div>

      <div className="mt-5 border-t border-stone-100 pt-4">
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
          Professional Links
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoField label="LinkedIn" value={links.linkedin} />
          <InfoField label="GitHub" value={links.github} />
          <InfoField label="Portfolio - Verify" value={links.portfolio} />

          <div>
            <InfoField label="Other Links - Verify" value={null} />

            <StringList
              items={getDisplayItems(links.other)}
              emptyMessage="No other links extracted."
            />
          </div>
        </div>
      </div>

      {personal.headline && (
        <div className="mt-5 border-t border-stone-100 pt-4">
          <InfoField
            label="Professional Headline"
            value={personal.headline}
          />
        </div>
      )}
    </Section>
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
  const groups = [
    {
      title: "Technical Skills",
      items: getDisplayItems(skills?.technical_skills),
    },
    {
      title: "Soft Skills",
      items: getDisplayItems(skills?.soft_skills),
    },
    {
      title: "Tools & Technologies",
      items: getDisplayItems(skills?.tools_and_technologies),
    },
    {
      title: "All Extracted Skills",
      items: getDisplayItems(skills?.all_skills),
    },
  ];

  return (
    <Section title="Extracted Skills">
      <div className="space-y-5">
        {groups.map((group) => (
          <div
            key={group.title}
            className="border-b border-stone-100 pb-4 last:border-0 last:pb-0"
          >
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
              {group.title} ({group.items.length})
            </h4>

            <StringList
              items={group.items}
              emptyMessage={`No ${group.title.toLowerCase()} extracted.`}
            />
          </div>
        ))}
      </div>
    </Section>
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
              <InfoField
                label="Location"
                value={item.location}
              />

              <InfoField
                label="Duration"
                value={
                  item.start_date || item.end_date
                    ? `${item.start_date || "N/A"} - ${item.end_date || "N/A"}`
                    : null
                }
              />

              <InfoField
                label="Grade"
                value={item.grade}
              />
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
              value={item.language || item.name || item}
            />

            <div className="mt-3">
              <InfoField
                label="Proficiency"
                value={item.proficiency || item.level}
              />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

// ============================================================
// EXPERIENCE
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
            <h4 className="text-sm font-semibold text-stone-900">
              {item.job_title ||
                item.position ||
                "Job title not extracted"}
            </h4>

            <p className="mt-1 text-sm text-stone-600">
              {item.company || "Company not extracted"}
            </p>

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
                <InfoField label="URL - Verify" value={item.url} />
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
// MASTER SELECTION GROUP
// ============================================================

function MasterSelectionGroup({
  title,
  matched,
  unmatched,
  options,
  suggestions,
  selectedIds,
  unmatchedSelections,
  onToggleMatched,
  onMapUnmatched,
}) {
  const safeMatched = getArray(matched);
  const safeUnmatched = getArray(unmatched);
  const safeSuggestions = getArray(suggestions);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-stone-900">
          {title}
        </h4>

        <span className="text-xs text-stone-500">
          {safeMatched.length} matched / {safeUnmatched.length} unmatched
        </span>
      </div>

      {/* MATCHED RECORDS */}

      <div className="rounded-xl border border-stone-200 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
          Matched Records
        </p>

        {safeMatched.length ? (
          <div className="space-y-3">
            {safeMatched.map((item) => {
              const id = Number(item.id);
              const isSelected = selectedIds.includes(id);

              return (
                <ReviewCheckbox
                  key={id}
                  checked={isSelected}
                  onChange={() => onToggleMatched(id)}
                >
                  <div>
                    <p className="text-sm font-medium text-stone-800">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs text-stone-400">
                      Master ID: {id} · {item.match_type || "matched"}
                    </p>

                    {item.matched_raw_values?.length > 0 && (
                      <p className="mt-1 text-xs text-stone-500">
                        Extracted as: {item.matched_raw_values.join(", ")}
                      </p>
                    )}
                  </div>
                </ReviewCheckbox>
              );
            })}
          </div>
        ) : (
          <EmptyState message="No matched records." />
        )}
      </div>

      {/* UNMATCHED RECORDS */}

      <div className="rounded-xl border border-stone-200 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
          Unmatched Records
        </p>

        {safeUnmatched.length ? (
          <div className="space-y-4">
            {safeUnmatched.map((rawValue, index) => {
              const suggestion = getSuggestionsForRawValue(
                safeSuggestions,
                rawValue
              );

              const suggestionOptions = getArray(
                suggestion?.suggestions
              );

              const availableOptions = mergeMasterOptions(
                options,
                suggestionOptions
              );

              const selectedId =
                unmatchedSelections[rawValue] || "";

              return (
                <div
                  key={`${rawValue}-${index}`}
                  className="border-b border-stone-100 pb-4 last:border-0 last:pb-0"
                >
                  <p className="mb-2 text-sm font-medium text-stone-800">
                    {rawValue}
                  </p>

                  {suggestionOptions.length > 0 && (
                    <p className="mb-2 text-xs text-amber-700">
                      Suggested matches:{" "}
                      {suggestionOptions
                        .map((item) => item.name)
                        .join(", ")}
                    </p>
                  )}

                  <SearchableMasterSelect
                    options={availableOptions}
                    selectedId={selectedId}
                    onSelect={(option) =>
                      onMapUnmatched(
                        rawValue,
                        option ? option.id : ""
                      )
                    }
                  />

                  <p className="mt-2 text-xs text-stone-400">
                    Select an existing master record or leave empty
                    to skip this entry.
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState message="All extracted entries were matched." />
        )}
      </div>
    </div>
  );
}

// ============================================================
// SKILLS REVIEW
// ============================================================

function SkillsReview({ processed, review, onChange }) {
  const toggleMatched = (id) => {
    const selected = review.selectedSkillIds.includes(id);

    onChange({
      ...review,
      selectedSkillIds: selected
        ? review.selectedSkillIds.filter((item) => item !== id)
        : [...review.selectedSkillIds, id],
    });
  };

  const mapUnmatched = (rawValue, id) => {
    onChange({
      ...review,
      unmatchedSkillSelections: {
        ...review.unmatchedSkillSelections,
        [rawValue]: id,
      },
    });
  };

  return (
    <Section title="Skills Review">
      <MasterSelectionGroup
        title="Skills"
        matched={processed.skills?.matched}
        unmatched={processed.skills?.unmatched}
        suggestions={processed.skills?.suggestions}
        options={getArray(processed.master_options?.skills)}
        selectedIds={review.selectedSkillIds}
        unmatchedSelections={review.unmatchedSkillSelections}
        onToggleMatched={toggleMatched}
        onMapUnmatched={mapUnmatched}
      />
    </Section>
  );
}

// ============================================================
// QUALIFICATIONS REVIEW
// ============================================================

function QualificationsReview({ processed, review, onChange }) {
  const toggleMatched = (id) => {
    const selected = review.selectedQualificationIds.includes(id);

    onChange({
      ...review,
      selectedQualificationIds: selected
        ? review.selectedQualificationIds.filter((item) => item !== id)
        : [...review.selectedQualificationIds, id],
    });
  };

  const mapUnmatched = (rawValue, id) => {
    onChange({
      ...review,
      unmatchedQualificationSelections: {
        ...review.unmatchedQualificationSelections,
        [rawValue]: id,
      },
    });
  };

  return (
    <Section title="Qualifications Review">
      <MasterSelectionGroup
        title="Qualifications"
        matched={processed.qualifications?.matched}
        unmatched={processed.qualifications?.unmatched}
        suggestions={processed.qualifications?.suggestions}
        options={getArray(processed.master_options?.qualifications)}
        selectedIds={review.selectedQualificationIds}
        unmatchedSelections={review.unmatchedQualificationSelections}
        onToggleMatched={toggleMatched}
        onMapUnmatched={mapUnmatched}
      />
    </Section>
  );
}

// ============================================================
// LANGUAGES REVIEW
// ============================================================

function LanguagesReview({ processed, review, onChange }) {
  const matched = getArray(processed.languages?.matched);
  const unmatched = getArray(processed.languages?.unmatched);
  const options = getArray(processed.master_options?.languages);

  const updateMatchedLanguage = (langId, changes) => {
    onChange({
      ...review,
      selectedLanguages: review.selectedLanguages.map((item) =>
        item.lang_id === langId ? { ...item, ...changes } : item
      ),
    });
  };

  const updateUnmatchedLanguage = (rawValue, changes) => {
    onChange({
      ...review,
      unmatchedLanguageSelections: {
        ...review.unmatchedLanguageSelections,
        [rawValue]: {
          ...review.unmatchedLanguageSelections[rawValue],
          ...changes,
        },
      },
    });
  };

  return (
    <Section title="Languages Review">
      <div className="space-y-5">
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
            Matched Languages
          </h4>

          {matched.length ? (
            <div className="space-y-3">
              {matched.map((item) => {
                const langId = Number(item.id);

                const selectedLanguage =
                  review.selectedLanguages.find(
                    (language) => language.lang_id === langId
                  );

                if (!selectedLanguage) return null;

                return (
                  <div
                    key={langId}
                    className="rounded-xl border border-stone-200 p-4"
                  >
                    <ReviewCheckbox
                      checked={selectedLanguage.selected}
                      onChange={(checked) =>
                        updateMatchedLanguage(langId, {
                          selected: checked,
                        })
                      }
                    >
                      <div>
                        <p className="text-sm font-medium text-stone-800">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-stone-400">
                          Master ID: {langId} · {item.match_type}
                        </p>
                      </div>
                    </ReviewCheckbox>

                    {selectedLanguage.selected && (
                      <div className="mt-4">
                        <label className="mb-2 block text-xs font-medium text-stone-500">
                          Proficiency
                        </label>

                        <select
                          value={selectedLanguage.proficiency_lvl}
                          onChange={(event) =>
                            updateMatchedLanguage(langId, {
                              proficiency_lvl: event.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-700 outline-none focus:border-stone-500"
                        >
                          <option value="">Select proficiency</option>

                          {PROFICIENCY_OPTIONS.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState message="No matched languages." />
          )}
        </div>

        <div className="border-t border-stone-100 pt-4">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
            Unmatched Languages
          </h4>

          {unmatched.length ? (
            <div className="space-y-4">
              {unmatched.map((rawValue, index) => {
                const selection =
                  review.unmatchedLanguageSelections[rawValue] || {};

                const suggestion = getSuggestionsForRawValue(
                  processed.languages?.suggestions,
                  rawValue
                );

                const availableOptions = mergeMasterOptions(
                  options,
                  suggestion?.suggestions
                );

                return (
                  <div
                    key={`${rawValue}-${index}`}
                    className="rounded-xl border border-stone-200 p-4"
                  >
                    <p className="mb-3 text-sm font-medium text-stone-800">
                      {rawValue}
                    </p>

                    <SearchableMasterSelect
                      options={availableOptions}
                      selectedId={selection.lang_id}
                      onSelect={(option) =>
                        updateUnmatchedLanguage(rawValue, {
                          lang_id: option ? option.id : "",
                        })
                      }
                    />

                    <div className="mt-4">
                      <label className="mb-2 block text-xs font-medium text-stone-500">
                        Proficiency
                      </label>

                      <select
                        value={selection.proficiency_lvl || ""}
                        onChange={(event) =>
                          updateUnmatchedLanguage(rawValue, {
                            proficiency_lvl: event.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-700 outline-none focus:border-stone-500"
                      >
                        <option value="">Select proficiency</option>

                        {PROFICIENCY_OPTIONS.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <p className="mt-2 text-xs text-stone-400">
                      Select an existing language and proficiency,
                      or leave this entry unselected to skip it.
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState message="All extracted languages were matched." />
          )}
        </div>
      </div>
    </Section>
  );
}

// ============================================================
// EXPERIENCE REVIEW
// ============================================================

function ExperienceReview({ review, onChange }) {
  const updateExperience = (index, changes) => {
    onChange({
      ...review,
      experiences: review.experiences.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...changes } : item
      ),
    });
  };

  const selectedCount = review.experiences.filter(
    (item) => item.selected
  ).length;

  return (
    <Section title="Work Experience Review">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-xs text-stone-500">
          Review and edit the records you want to save.
        </p>

        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">
          {selectedCount} selected
        </span>
      </div>

      {review.experiences.length ? (
        <div className="space-y-4">
          {review.experiences.map((item, index) => (
            <div
              key={index}
              className="rounded-xl border border-stone-200 p-4"
            >
              <ReviewCheckbox
                checked={item.selected}
                onChange={(checked) =>
                  updateExperience(index, {
                    selected: checked,
                  })
                }
              >
                <div>
                  <p className="text-sm font-semibold text-stone-800">
                    {item.designation || "Designation not extracted"}
                  </p>

                  <p className="mt-1 text-xs text-stone-500">
                    {item.company_name || "Company not extracted"}
                  </p>
                </div>
              </ReviewCheckbox>

              {item.validation_errors?.length > 0 && (
                <div className="mt-3 rounded-lg bg-amber-50 p-3">
                  <p className="text-xs font-semibold text-amber-800">
                    Review required
                  </p>

                  {item.validation_errors.map((error, errorIndex) => (
                    <p
                      key={errorIndex}
                      className="mt-1 text-xs text-amber-700"
                    >
                      {error}
                    </p>
                  ))}
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-stone-500">
                    Company Name
                  </label>

                  <input
                    type="text"
                    value={item.company_name}
                    onChange={(event) =>
                      updateExperience(index, {
                        company_name: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-stone-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-stone-500">
                    Designation
                  </label>

                  <input
                    type="text"
                    value={item.designation}
                    onChange={(event) =>
                      updateExperience(index, {
                        designation: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-stone-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-stone-500">
                    Start Date
                  </label>

                  <input
                    type="date"
                    value={item.start_date || ""}
                    onChange={(event) =>
                      updateExperience(index, {
                        start_date: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-stone-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-stone-500">
                    End Date
                  </label>

                  <input
                    type="date"
                    value={
                      item.is_current ? "" : item.end_date || ""
                    }
                    disabled={item.is_current}
                    onChange={(event) =>
                      updateExperience(index, {
                        end_date: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-stone-500 disabled:bg-stone-100"
                  />
                </div>
              </div>

              <label className="mt-4 flex items-center gap-2 text-sm text-stone-600">
                <input
                  type="checkbox"
                  checked={item.is_current}
                  onChange={(event) =>
                    updateExperience(index, {
                      is_current: event.target.checked,
                      end_date: event.target.checked
                        ? ""
                        : item.end_date,
                    })
                  }
                  className="h-4 w-4 accent-[#281E1C]"
                />

                I currently work here
              </label>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message="No experience records extracted." />
      )}
    </Section>
  );
}

// ============================================================
// PROFESSIONAL SUMMARY REVIEW
// ============================================================

function SummaryReview({ review, onChange }) {
  return (
    <Section title="Professional Summary Review">
      <p className="mb-3 text-xs leading-5 text-stone-500">
        Edit your professional summary before saving it to your profile.
      </p>

      <textarea
        rows={6}
        value={review.professionalSummary}
        onChange={(event) =>
          onChange({
            ...review,
            professionalSummary: event.target.value,
          })
        }
        placeholder="Enter your professional summary..."
        className="w-full resize-y rounded-xl border border-stone-300 bg-white p-4 text-sm leading-6 text-stone-700 outline-none focus:border-stone-500"
      />
    </Section>
  );
}

// ============================================================
// MATCHING SUMMARY
// ============================================================

function MatchingStep({ status, data, error, onMatch }) {
  const processed = data?.data || {};
  const summary = processed.processing_summary || {};

  return (
    <Section title="Step 2 — Match with JobNest">
      <div className="space-y-4">
        {status === "idle" && (
          <>
            <StatusBanner
              variant="warning"
              title="Matching Not Started"
              description="Your extracted CV information is ready. Start matching it against JobNest master records."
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

        {status === "loading" && (
          <div className="flex flex-col items-center rounded-xl bg-stone-50 py-10 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-[#C83214]" />

            <h4 className="mt-4 text-sm font-semibold text-stone-900">
              Matching CV Information...
            </h4>

            <p className="mt-2 text-sm text-stone-500">
              Comparing extracted information with JobNest master records.
            </p>
          </div>
        )}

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

        {status === "success" && (
          <>
            <StatusBanner
              variant="success"
              title="CV Matching Completed"
              description="Your extracted information has been compared with JobNest master records."
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  label: "Skills Matched",
                  value: summary.skills?.matched ?? 0,
                },
                {
                  label: "Qualifications",
                  value: summary.qualifications?.matched ?? 0,
                },
                {
                  label: "Languages",
                  value: summary.languages?.matched ?? 0,
                },
                {
                  label: "Valid Experience",
                  value: summary.experience?.valid ?? 0,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-stone-50 p-4"
                >
                  <p className="text-xs text-stone-500">
                    {item.label}
                  </p>

                  <p className="mt-2 text-2xl font-semibold text-stone-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <details className="rounded-xl border border-stone-200 p-4">
              <summary className="cursor-pointer text-sm font-medium text-stone-700">
                View detailed matching API response
              </summary>

              <pre className="mt-4 max-h-[400px] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-stone-50 p-4 text-xs leading-6 text-stone-700">
                {JSON.stringify(data, null, 2)}
              </pre>
            </details>
          </>
        )}
      </div>
    </Section>
  );
}

// ============================================================
// SAVE & SUBMIT RESULT
// ============================================================

function SavingResult({ result }) {
  const saved = result?.saved || {};
  const hasSavedCounts = Object.keys(saved).length > 0;

  return (
    <Section title="Database Saving Result">
      <StatusBanner
        variant="success"
        title="CV Information Saved Successfully"
        description={
          result?.message ||
          "Your CV information has been successfully submitted."
        }
      />

      {hasSavedCounts ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(saved).map(([key, value]) => (
            <div
              key={key}
              className="rounded-xl bg-stone-50 p-3"
            >
              <p className="text-xs capitalize text-stone-500">
                {key.replace(/_/g, " ")}
              </p>

              <p className="mt-1 text-xl font-semibold text-stone-900">
                {value}
              </p>

              <p className="text-xs text-stone-400">
                New records
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-stone-500">
          Saving completed. No individual saving counts were returned.
        </p>
      )}

      <p className="mt-4 text-xs text-stone-500">
        Professional summary:{" "}
        {result?.professional_summary_updated
          ? "Updated"
          : "Not changed"}
      </p>
    </Section>
  );
}

// ============================================================
// STEP 3: REVIEW & SUBMIT
// SAVE & SUBMIT BUTTON IS AT THE TOP
// ============================================================

function ReviewAndSubmitStep({
  processed,
  review,
  onChange,
  onSubmit,
  saveStatus,
  saveError,
  saveResult,
}) {
  if (!review) return null;

  const masterOptionsAvailable = Boolean(
    processed.master_options &&
    Array.isArray(processed.master_options.skills) &&
    Array.isArray(processed.master_options.qualifications) &&
    Array.isArray(processed.master_options.languages)
  );

  return (
    <div className="space-y-5">

      {/* TOP SAVE & SUBMIT AREA */}

      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Step 3 — Review & Submit
            </h3>

            <p className="mt-1 text-sm text-stone-500">
              Review your information and submit the selected records.
            </p>
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={
              saveStatus === "loading" ||
              saveStatus === "success"
            }
            className="shrink-0 rounded-xl bg-[#281E1C] px-7 py-3 text-sm font-semibold text-white hover:bg-[#44332F] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saveStatus === "loading"
              ? "Submitting..."
              : saveStatus === "success"
                ? "Submitted Successfully"
                : "Save & Submit"}
          </button>
        </div>

        {saveStatus === "loading" && (
          <p className="mt-3 text-xs text-stone-400">
            Saving your candidate information. Please do not close this window.
          </p>
        )}

        {saveStatus === "error" && (
          <div className="mt-4">
            <StatusBanner
              variant="error"
              title="Submission Failed"
              description={saveError}
            />
          </div>
        )}

        {saveStatus === "success" && (
          <div className="mt-4">
            <StatusBanner
              variant="success"
              title="Information Submitted Successfully"
              description={saveResult?.message}
            />
          </div>
        )}
      </div>

      {/* MASTER OPTIONS WARNING */}

      {!masterOptionsAvailable && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-800">
            Master dropdown data is missing
          </p>

          <p className="mt-1 text-xs leading-5 text-amber-700">
            The matching API should return master_options for
            Skills, Qualifications and Languages.
          </p>
        </div>
      )}

      {/* SELECTED COUNTS */}

      <Section title="Selection Summary">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-stone-50 p-3">
            <p className="text-xs text-stone-500">
              Selected Skills
            </p>

            <p className="mt-1 text-xl font-semibold text-stone-900">
              {review.selectedSkillIds.length}
            </p>
          </div>

          <div className="rounded-xl bg-stone-50 p-3">
            <p className="text-xs text-stone-500">
              Selected Qualifications
            </p>

            <p className="mt-1 text-xl font-semibold text-stone-900">
              {review.selectedQualificationIds.length}
            </p>
          </div>

          <div className="rounded-xl bg-stone-50 p-3">
            <p className="text-xs text-stone-500">
              Selected Languages
            </p>

            <p className="mt-1 text-xl font-semibold text-stone-900">
              {review.selectedLanguages.filter(
                (item) => item.selected
              ).length}
            </p>
          </div>

          <div className="rounded-xl bg-stone-50 p-3">
            <p className="text-xs text-stone-500">
              Selected Experience
            </p>

            <p className="mt-1 text-xl font-semibold text-stone-900">
              {review.experiences.filter(
                (item) => item.selected
              ).length}
            </p>
          </div>
        </div>
      </Section>

      {/* SKILLS */}

      <SkillsReview
        processed={processed}
        review={review}
        onChange={onChange}
      />

      {/* QUALIFICATIONS */}

      <QualificationsReview
        processed={processed}
        review={review}
        onChange={onChange}
      />

      {/* LANGUAGES */}

      <LanguagesReview
        processed={processed}
        review={review}
        onChange={onChange}
      />

      {/* EXPERIENCE */}

      <ExperienceReview
        review={review}
        onChange={onChange}
      />

      {/* SUMMARY */}

      <SummaryReview
        review={review}
        onChange={onChange}
      />

      {/* INFORMATION NOTE */}

      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <p className="text-sm leading-6 text-stone-600">
          Only selected and approved records will be submitted.
          Unmatched entries without an existing master selection
          will be skipped. Projects, certifications, personal
          information, experience locations and responsibilities
          are not included in database saving.
        </p>
      </div>
    </div>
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
  reviewData,
  onReviewChange,
  onSubmit,
  saveStatus,
  saveError,
  saveResult,
  processingMode,
}) {
  const processedData = matchingData?.data;

  const showReview =
    matchingStatus === "success" &&
    reviewData &&
    (
      processingMode !== "full-auto" ||
      saveStatus === "error"
    );

  return (
    <div className="space-y-5">
      <StatusBanner
        title="CV Parsing Completed"
        description="Your resume information has been extracted."
      />

      <ExtractedProfile parserData={data} />

      <ProfessionalSummary summary={data.summary} />

      <SkillsSection skills={data.skills || {}} />

      <EducationSection
        items={getArray(data.education)}
      />

      <LanguagesSection
        items={getArray(data.languages)}
      />

      <ExperienceSection
        items={getArray(data.experience)}
      />

      <TotalExperience
        years={data.total_experience_years}
      />

      <ProjectsSection
        items={getArray(data.projects)}
      />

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

      {/* STEP 3: MANUAL OR SEMI-AUTOMATIC SAVE */}

      {showReview && (
        <ReviewAndSubmitStep
          processed={processedData}
          review={reviewData}
          onChange={onReviewChange}
          onSubmit={onSubmit}
          saveStatus={saveStatus}
          saveError={saveError}
          saveResult={saveResult}
        />
      )}

      {/* FULL AUTOMATIC SAVE IN PROGRESS */}

      {processingMode === "full-auto" &&
        saveStatus === "loading" && (
          <Section title="Step 3 — Database Saving">
            <div className="flex flex-col items-center rounded-xl bg-stone-50 py-10 text-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-[#C83214]" />

              <h4 className="mt-4 text-sm font-semibold text-stone-900">
                Saving Candidate Information...
              </h4>

              <p className="mt-2 text-sm text-stone-500">
                Submitting matched records to their respective database tables.
              </p>
            </div>
          </Section>
        )}

      {/* FULL AUTOMATIC SAVE RESULT */}

      {processingMode === "full-auto" &&
        saveStatus === "success" && (
          <SavingResult result={saveResult} />
        )}

      {/* ACTION BUTTONS */}

      <div className="flex flex-col justify-end gap-3 border-t border-stone-200 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={onReparse}
          disabled={
            matchingStatus === "loading" ||
            saveStatus === "loading"
          }
          className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50"
        >
          Parse Again
        </button>

        <button
          type="button"
          onClick={onClose}
          disabled={saveStatus === "loading"}
          className="rounded-xl bg-[#281E1C] px-7 py-3 text-sm font-semibold text-white hover:bg-[#44332F] disabled:opacity-50"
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
  // ==========================================================
  // PARSER STATE
  // ==========================================================

  const [status, setStatus] = useState("idle");
  const [parsedData, setParsedData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // ==========================================================
  // MATCHING STATE
  // ==========================================================

  const [matchingStatus, setMatchingStatus] = useState("idle");
  const [matchingData, setMatchingData] = useState(null);
  const [matchingError, setMatchingError] = useState("");

  // ==========================================================
  // REVIEW STATE
  // ==========================================================

  const [reviewData, setReviewData] = useState(null);

  // ==========================================================
  // SAVE STATE
  // ==========================================================

  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveError, setSaveError] = useState("");
  const [saveResult, setSaveResult] = useState(null);

  // ==========================================================
  // PROCESSING MODE
  // manual | semi-auto | full-auto
  // ==========================================================

  const [processingMode, setProcessingMode] = useState("");

  const isBusy =
    status === "loading" ||
    matchingStatus === "loading" ||
    saveStatus === "loading";

  const handleClose = useCallback(() => {
    if (!isBusy) {
      onClose?.();
    }
  }, [isBusy, onClose]);

  // ==========================================================
  // RESET PREVIOUS RESULTS
  // ==========================================================

  const resetProcessing = useCallback((mode) => {
    setProcessingMode(mode);

    setStatus("idle");
    setParsedData(null);
    setErrorMessage("");

    setMatchingStatus("idle");
    setMatchingData(null);
    setMatchingError("");

    setReviewData(null);

    setSaveStatus("idle");
    setSaveError("");
    setSaveResult(null);
  }, []);

  // ==========================================================
  // MODE 1: MANUAL STEP 1 — RUN PARSER ONLY
  // ==========================================================

  const handleParseCV = useCallback(async () => {
    resetProcessing("manual");

    setStatus("loading");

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

      const extractedData = await requestParser(
        resume.resume_id,
        token
      );

      setParsedData(extractedData);
      setStatus("success");

    } catch (error) {
      setErrorMessage(
        error.message || "Unable to parse your CV."
      );

      setStatus("error");
    }
  }, [resume?.resume_id, resetProcessing]);

  // ==========================================================
  // MODE 1: MANUAL STEP 2 — MATCH WITH JOBNEST
  // ==========================================================

  const handleMatchCV = useCallback(async () => {
    if (!parsedData) {
      setMatchingError("Parsed CV data is not available.");
      setMatchingStatus("error");
      return;
    }

    setProcessingMode((current) =>
      current === "full-auto" ? "semi-auto" : current
    );

    setMatchingStatus("loading");
    setMatchingError("");

    setSaveStatus("idle");
    setSaveError("");
    setSaveResult(null);

    setReviewData(null);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      const result = await requestMatching(
        parsedData,
        token
      );

      setMatchingData(result);

      setReviewData(
        createInitialReviewData(result.data, parsedData)
      );

      setMatchingStatus("success");

    } catch (error) {
      setMatchingError(
        error.message || "Unable to match CV information."
      );

      setMatchingStatus("error");
    }
  }, [parsedData]);

  // ==========================================================
  // MODE 2: PARSER + MATCHING AUTOMATICALLY
  // SAVE & SUBMIT REMAINS MANUAL
  // ==========================================================

  const handleParserAndMatching = useCallback(async () => {
    resetProcessing("semi-auto");

    setStatus("loading");

    let stage = "parser";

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

      // STEP 1: PARSER

      const extractedData = await requestParser(
        resume.resume_id,
        token
      );

      setParsedData(extractedData);
      setStatus("success");

      // STEP 2: MATCHING

      stage = "matching";

      setMatchingStatus("loading");

      const matchingResult = await requestMatching(
        extractedData,
        token
      );

      setMatchingData(matchingResult);

      setReviewData(
        createInitialReviewData(
          matchingResult.data,
          extractedData
        )
      );

      setMatchingStatus("success");

      // IMPORTANT:
      // Save API is NOT called in this mode.
      // Candidate will use Save & Submit at the top.

    } catch (error) {
      if (stage === "parser") {
        setErrorMessage(
          error.message || "Unable to parse your CV."
        );

        setStatus("error");
      } else {
        setMatchingError(
          error.message || "Unable to match CV information."
        );

        setMatchingStatus("error");
      }
    }
  }, [resume?.resume_id, resetProcessing]);

  // ==========================================================
  // MODE 3: FULL AUTOMATIC PROCESSING
  // PARSER -> MATCHING -> CONFIRM AND SAVE
  // ==========================================================

  const handleFullyAutomatic = useCallback(async () => {
    resetProcessing("full-auto");

    setStatus("loading");

    let stage = "parser";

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
      // STEP 1: PARSER
      // ------------------------------------------------------

      const extractedData = await requestParser(
        resume.resume_id,
        token
      );

      setParsedData(extractedData);
      setStatus("success");

      // ------------------------------------------------------
      // STEP 2: MATCHING
      // ------------------------------------------------------

      stage = "matching";

      setMatchingStatus("loading");

      const matchingResult = await requestMatching(
        extractedData,
        token
      );

      setMatchingData(matchingResult);

      const initialReview = createInitialReviewData(
        matchingResult.data,
        extractedData
      );

      setReviewData(initialReview);
      setMatchingStatus("success");

      // ------------------------------------------------------
      // STEP 3: BUILD AUTOMATIC PAYLOAD
      // ------------------------------------------------------

      stage = "saving";

      setSaveStatus("loading");

      const payload = buildAutomaticConfirmationPayload(
        matchingResult.data,
        extractedData
      );

      // ------------------------------------------------------
      // STEP 3: CONFIRM AND SAVE
      // ------------------------------------------------------

      const confirmationResult = await requestConfirmation(
        payload,
        token
      );

      setSaveResult(confirmationResult);
      setSaveStatus("success");

    } catch (error) {
      console.error("Automatic CV processing failed:", error);

      if (stage === "parser") {
        setErrorMessage(
          error.message || "CV Parser failed."
        );

        setStatus("error");
      }

      if (stage === "matching") {
        setMatchingError(
          error.message || "JobNest matching failed."
        );

        setMatchingStatus("error");
      }

      if (stage === "saving") {
        setSaveError(
          error.message || "Database saving failed."
        );

        setSaveStatus("error");
      }
    }
  }, [resume?.resume_id, resetProcessing]);

  // ==========================================================
  // MANUAL / SEMI-AUTOMATIC SAVE & SUBMIT
  // ==========================================================

  const handleSaveAndSubmit = useCallback(async () => {
    if (!reviewData) {
      setSaveError("Review data is not available.");
      setSaveStatus("error");
      return;
    }

    setSaveStatus("loading");
    setSaveError("");
    setSaveResult(null);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      const payload = buildConfirmationPayload(reviewData);

      const result = await requestConfirmation(
        payload,
        token
      );

      setSaveResult(result);
      setSaveStatus("success");

    } catch (error) {
      setSaveError(
        error.message || "Unable to save candidate information."
      );

      setSaveStatus("error");
    }
  }, [reviewData]);

  // ==========================================================
  // REVIEW EDIT HANDLER
  // ==========================================================

  const handleReviewChange = useCallback((updatedReview) => {
    setReviewData(updatedReview);

    // Editing after a previous submission allows a new submission.

    setSaveStatus("idle");
    setSaveError("");
    setSaveResult(null);
  }, []);

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
      onClick={handleClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-[#F7F6F4] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >

        {/* HEADER */}

        <header className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-stone-900">
              CV Parser & Processing
            </h2>

            <p className="mt-1 text-sm text-stone-500">
              Choose how you want to process your uploaded resume.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isBusy}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-xl text-stone-600 hover:bg-stone-200 disabled:opacity-50"
          >
            &times;
          </button>
        </header>

        {/* BODY */}

        <div className="overflow-y-auto p-5 sm:p-7">

          {/* =================================================
              INITIAL SCREEN: THREE PROCESSING OPTIONS
          ================================================= */}

          {status === "idle" && (
            <div className="mx-auto max-w-3xl py-8">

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

              <div className="text-center">
                <h3 className="text-xl font-semibold text-stone-900">
                  Process Your CV
                </h3>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-stone-500">
                  Select one of the three processing methods.
                  You can process each step manually, run parsing
                  and matching together, or complete all operations
                  with one click.
                </p>
              </div>

              {/* SELECTED RESUME */}

              <div className="mx-auto mt-6 max-w-xl rounded-xl border border-stone-200 bg-white p-4">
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

              {/* THREE OPTIONS */}

              <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">

                {/* OPTION 1: MANUAL */}

                <div className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5">
                  <div className="flex-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                      Option 1
                    </span>

                    <h4 className="mt-3 text-base font-semibold text-stone-900">
                      Manual Processing
                    </h4>

                    <p className="mt-2 text-sm leading-6 text-stone-500">
                      Run each operation separately and control
                      when to proceed to the next step.
                    </p>

                    <div className="mt-5 space-y-3 text-xs text-stone-600">
                      <p>1. Run CV Parser</p>
                      <p>2. Match with JobNest</p>
                      <p>3. Save & Submit</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleParseCV}
                    className="mt-6 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-100"
                  >
                    Run Parser Only
                  </button>
                </div>

                {/* OPTION 2: SEMI-AUTOMATIC */}

                <div className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5">
                  <div className="flex-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                      Option 2
                    </span>

                    <h4 className="mt-3 text-base font-semibold text-stone-900">
                      Parser + Matching
                    </h4>

                    <p className="mt-2 text-sm leading-6 text-stone-500">
                      Run parser and matching automatically.
                      Review the results and submit them yourself.
                    </p>

                    <div className="mt-5 space-y-3 text-xs text-stone-600">
                      <p>1. Parser runs automatically</p>
                      <p>2. Matching runs automatically</p>
                      <p>3. Click Save & Submit at the top</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleParserAndMatching}
                    className="mt-6 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-100"
                  >
                    Run Parser + Matching
                  </button>
                </div>

                {/* OPTION 3: FULLY AUTOMATIC */}

                <div className="flex flex-col rounded-2xl border border-[#281E1C] bg-[#281E1C] p-5 text-white">
                  <div className="flex-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-stone-300">
                      Option 3
                    </span>

                    <h4 className="mt-3 text-base font-semibold text-white">
                      Fully Automatic
                    </h4>

                    <p className="mt-2 text-sm leading-6 text-stone-300">
                      Complete parsing, matching and database
                      submission with a single click.
                    </p>

                    <div className="mt-5 space-y-3 text-xs text-stone-300">
                      <p>1. CV Parser</p>
                      <p>2. JobNest Matching</p>
                      <p>3. Automatic Save & Submit</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleFullyAutomatic}
                    className="mt-6 w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#281E1C] hover:bg-stone-100"
                  >
                    Run All Three Steps
                  </button>
                </div>
              </div>

              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl px-6 py-3 text-sm font-medium text-stone-600 hover:bg-stone-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* =================================================
              PARSER LOADING
          ================================================= */}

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
                Please do not close this window.
              </p>
            </div>
          )}

          {/* =================================================
              PARSER ERROR
          ================================================= */}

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
                  onClick={() => resetProcessing("")}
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

          {/* =================================================
              PARSER RESULTS + MATCHING + SUBMISSION
          ================================================= */}

          {status === "success" && parsedData && (
            <ParserResults
              data={parsedData}
              onClose={handleClose}
              onReparse={handleParseCV}
              onMatch={handleMatchCV}
              matchingStatus={matchingStatus}
              matchingData={matchingData}
              matchingError={matchingError}
              reviewData={reviewData}
              onReviewChange={handleReviewChange}
              onSubmit={handleSaveAndSubmit}
              saveStatus={saveStatus}
              saveError={saveError}
              saveResult={saveResult}
              processingMode={processingMode}
            />
          )}
        </div> 
      </div>
    </div>
  );
}