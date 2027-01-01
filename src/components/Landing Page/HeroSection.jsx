"use client";

import React, { useState } from "react";

const CALLOUTS = [
  {
    id: "parser",
    label: "AI CV Parser",
    detail: "Extracts skills, experience & entities in under 1.2s",
  },
  {
    id: "matching",
    label: "96% JD Match",
    detail: "Semantic + structured fit scoring against job role",
  },
  {
    id: "screening",
    label: "AI Interview & Scoring",
    detail: "Automated question generation & response evaluation",
  },
];

const FEATURE_PILLS = [
  "CV Parsing",
  "JD Matching",
  "AI Interview",
  "Answer Scoring",
  "Video Analysis",
];

const HEROsection = ({ onAction }) => {
  const [activeCallout, setActiveCallout] = useState(CALLOUTS[0].id);

  const selectedCallout =
    CALLOUTS.find((item) => item.id === activeCallout) || CALLOUTS[0];

  const handleAction = (target) => {
    if (onAction) onAction(target);
  };

  return (
    <section
      id="home"
      aria-label="JobNest Hero Section"
      className="relative flex min-h-screen items-center overflow-hidden bg-[#F4F4F2] text-[#141414]"
    >
      {/* ============ AMBIENT GLOWS ============ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(248,107,43,0.14),transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-40 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(248,107,43,0.08),transparent_70%)]"
      />

      {/* ============ WATERMARK ============ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-24 z-0 flex select-none justify-center overflow-hidden"
      >
        <span className="whitespace-nowrap text-[6rem] font-bold leading-none tracking-tighter text-white/70 sm:text-[10rem] lg:text-[14rem]">
          FIND YOUR DREAM
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 pb-16 pt-32 sm:px-6 lg:px-8">
        {/* ============ TOP 3-COLUMN GRID ============ */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">

          {/* ==================================================
              LEFT — Hero Copy + CTAs
          ================================================== */}
          <div className="space-y-6 lg:col-span-4">

            {/* Eyebrow — soft orange pill with sparkle */}
            <span
              className="
                inline-flex items-center gap-1.5 rounded-full
                bg-[#FFF1E9] px-3.5 py-1.5
                text-[11px] font-semibold uppercase tracking-[0.18em]
                text-[#F86B2B]
              "
            >
              <svg
                className="h-3 w-3"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
              </svg>
              AI-Powered Hiring Engine
            </span>

            {/* H1 — stronger hierarchy, gradient accent */}
            <h1 className="text-[2.75rem] font-extrabold leading-[1.02] tracking-[-0.03em] text-[#141414] sm:text-[3.25rem]">
              Your
              <span className="block bg-gradient-to-br from-[#FF8A4C] via-[#F86B2B] to-[#E85D1F] bg-clip-text text-transparent">
                Dream Job
              </span>
            </h1>

            <p className="max-w-md text-[15px] leading-relaxed text-[#6B7280]">
              Say goodbye to the ordinary job hunt. Discover personalized
              career opportunities that match your skills, powered by our
              smart AI engine.
            </p>

            {/* CTA row — orange gradient primary + white secondary pill */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleAction("jobs")}
                className="
                  inline-flex cursor-pointer items-center gap-2 rounded-full
                  bg-gradient-to-br from-[#FF8A4C] to-[#F26522]
                  px-6 py-3.5 text-[13px] font-semibold text-white
                  shadow-[0_10px_28px_rgba(248,107,43,0.32)]
                  transition-all duration-200
                  hover:from-[#FF7A3A] hover:to-[#E85D1F]
                  hover:-translate-y-0.5
                  hover:shadow-[0_14px_34px_rgba(248,107,43,0.44)]
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-[#F86B2B]
                  focus-visible:ring-offset-2
                "
              >
                <span>Explore Jobs</span>
                <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction("demo")}
                className="
                  inline-flex cursor-pointer items-center gap-2 rounded-full
                  border border-[#EFEFED] bg-white px-6 py-3.5 text-[13px]
                  font-medium text-[#141414] shadow-[0_2px_8px_rgba(0,0,0,0.04)]
                  transition-all duration-200
                  hover:border-[#DDDDDB] hover:bg-[#F7F7F5]
                  hover:-translate-y-0.5
                  hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-[#F86B2B]
                  focus-visible:ring-offset-2
                "
              >
                <span className="text-[#F86B2B]">▶</span>
                <span>Live Pipeline</span>
              </button>
            </div>

            {/* Pipeline Preview card */}
            <div
              className="
                flex max-w-sm items-center gap-3 rounded-full
                border border-[#EFEFED] bg-white p-1.5 pr-5
                shadow-[0_6px_20px_rgba(0,0,0,0.05)]
                transition-all duration-200
                hover:shadow-[0_10px_28px_rgba(0,0,0,0.08)]
              "
            >
              <button
                type="button"
                onClick={() => handleAction("demo")}
                aria-label="Preview AI hiring workflow"
                className="
                  flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center
                  rounded-full bg-gradient-to-br from-[#FF8A4C] to-[#F26522]
                  text-white shadow-[0_6px_16px_rgba(248,107,43,0.36)]
                  transition-all duration-200
                  hover:from-[#FF7A3A] hover:to-[#E85D1F]
                  hover:scale-105
                  hover:shadow-[0_8px_22px_rgba(248,107,43,0.48)]
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-[#F86B2B]
                  focus-visible:ring-offset-2
                "
              >
                <span className="ml-0.5 text-xs">▶</span>
              </button>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#141414]">
                  Live Pipeline Preview
                </p>
                <p className="truncate text-[11px] text-[#6B7280]">
                  Resume NER → Match Score → Interview
                </p>
              </div>
            </div>
          </div>

          {/* ==================================================
              CENTER — Spotlight Card (reference "Total Earnings" vibe)
          ================================================== */}
          <div className="relative flex justify-center lg:col-span-4">
            <div className="relative w-full max-w-sm">

              {/* Floating callout pills */}
              {CALLOUTS.map((item, i) => {
                const isSelected = item.id === activeCallout;
                const pos = [
                  "top-2 -left-4 sm:-left-10",
                  "top-1/2 -right-4 sm:-right-10 -translate-y-1/2",
                  "bottom-4 -left-4 sm:-left-10",
                ][i];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveCallout(item.id)}
                    className={`absolute z-20 cursor-pointer rounded-full border px-4 py-2 text-[11px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F86B2B] focus-visible:ring-offset-2 ${pos} ${
                      isSelected
                        ? "border-[#1A1A1A] bg-[#1A1A1A] text-white shadow-[0_10px_24px_rgba(0,0,0,0.22)]"
                        : "border-[#EFEFED] bg-white text-[#6B7280] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 hover:border-[#DDDDDB] hover:text-[#141414] hover:shadow-[0_8px_24px_rgba(0,0,0,0.10)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {/* Main spotlight card — orange-gradient top + white body */}
              <div className="relative z-10 mx-auto w-80 overflow-hidden rounded-[20px] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.10)] sm:w-96">

                {/* ===== ORANGE GRADIENT HEADER BLOCK ===== */}
                <div className="relative overflow-hidden bg-gradient-to-br from-[#FF8A4C] via-[#F86B2B] to-[#E85D1F] px-6 py-6 text-white">
                  {/* subtle decorative glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/15 blur-2xl"
                  />

                  <div className="relative">
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/80">
                      Top Candidate Match
                    </p>

                    <div className="mt-2 flex items-start justify-between gap-3">
                      <p className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-white">
                        Ayesha Tariq
                      </p>

                      <span
                        className="
                          shrink-0 rounded-full bg-white px-3 py-1.5
                          text-xs font-bold text-[#F86B2B]
                          shadow-[0_4px_12px_rgba(0,0,0,0.12)]
                        "
                      >
                        96% Fit
                      </span>
                    </div>

                    {/* tiny role line */}
                    <p className="mt-1 text-[11px] font-medium text-white/85">
                      Backend / AI Engineer · Screening 8.9 / 10
                    </p>
                  </div>
                </div>

                {/* ===== WHITE DETAILS SECTION ===== */}
                <div className="px-6 pb-6 pt-5">
                  <div className="space-y-3 text-[13px]">
                    <div className="flex justify-between gap-4">
                      <span className="text-[#6B7280]">Role</span>
                      <span className="font-medium text-[#141414]">
                        Backend / AI Engineer
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#6B7280]">CV Extraction</span>
                      <span className="font-medium text-[#141414]">
                        Python, Django, NLP
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#6B7280]">Screening Score</span>
                      <span className="font-medium text-[#141414]">
                        8.9 / 10
                      </span>
                    </div>
                  </div>

                  {/* Dark tooltip info box */}
                  <div className="mt-5 rounded-[14px] bg-[#1A1A1A] p-3.5 text-[11px] leading-relaxed text-white/85">
                    <span className="font-semibold text-white">
                      {selectedCallout.label}:{" "}
                    </span>
                    {selectedCallout.detail}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ==================================================
              RIGHT — Metrics card (with chart) + Learn More
          ================================================== */}
          <div className="flex flex-col space-y-5 lg:col-span-4 lg:items-end">

            {/* METRIC CARD — label + big number + mini chart */}
            <div className="w-full max-w-xs rounded-[20px] bg-white p-5 shadow-[0_16px_40px_rgba(0,0,0,0.08)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
                Avg. Shortlist Speed
              </p>

              <p className="mt-1.5 text-5xl font-bold tracking-tight text-[#141414] tabular-nums sm:text-[56px]">
                3.4<span className="text-[#F86B2B]">x</span>
              </p>

              <p className="mt-1 text-xs text-[#6B7280]">
                Faster screening with automated scoring
              </p>

              {/* Decorative mini bar chart — reference chart rhythm */}
              <div
                className="mt-4 flex h-14 items-end gap-1.5"
                aria-hidden="true"
              >
                {[38, 62, 48, 82, 58, 96, 70].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-[#F26522] to-[#FF8A4C]"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Signal Over Noise */}
            <div className="max-w-xs">
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#141414]">
                Signal Over Noise.
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
                Every resume, skill match, and interview answer evaluated
                consistently before human review.
              </p>
            </div>

            {/* Evaluation mini-card */}
            <div className="w-full max-w-xs rounded-[20px] bg-white p-4 shadow-[0_16px_40px_rgba(0,0,0,0.08)]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#FF8A4C] to-[#F26522] text-xs font-bold text-white shadow-[0_8px_18px_rgba(248,107,43,0.36)]">
                  AI
                </div>
                <div className="text-left">
                  <p className="text-[13px] font-semibold text-[#141414]">
                    Multi-Stage Evaluation
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    CV parsing + fit ranking + interview scoring
                  </p>
                </div>
              </div>
            </div>

            {/* Learn More pill */}
            <a
              href="#features"
              onClick={(e) => {
                if (onAction) {
                  e.preventDefault();
                  onAction("features");
                }
              }}
              className="
                inline-flex items-center gap-2 rounded-full
                border border-[#EFEFED] bg-white px-6 py-3
                text-[12px] font-semibold text-[#141414]
                shadow-[0_2px_8px_rgba(0,0,0,0.04)]
                transition-all duration-200
                hover:border-[#DDDDDB] hover:bg-[#F7F7F5]
                hover:-translate-y-0.5
                hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]
                focus-visible:outline-none
                focus-visible:ring-2 focus-visible:ring-[#F86B2B]
                focus-visible:ring-offset-2
              "
            >
              Learn More ↓
            </a>
          </div>
        </div>

        {/* ============ BOTTOM FEATURE PILL STRIP ============ */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFED] pt-8">
          {FEATURE_PILLS.map((pill) => (
            <span
              key={pill}
              className="
                inline-flex cursor-default items-center gap-2
                rounded-full border border-[#EFEFED] bg-white
                px-5 py-2 text-xs font-medium text-[#6B7280]
                shadow-[0_2px_8px_rgba(0,0,0,0.04)]
                transition-all duration-200
                hover:-translate-y-0.5 hover:border-[#DDDDDB]
                hover:text-[#141414]
                hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]
              "
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#F86B2B]" />
              {pill}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HEROsection;