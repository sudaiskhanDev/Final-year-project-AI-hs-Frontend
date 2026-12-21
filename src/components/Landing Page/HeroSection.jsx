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
      className="relative flex min-h-screen items-center overflow-hidden bg-[#F7F4F1] text-[#121212]"
    >
      {/* Very subtle warm ambient glow — NOT a full gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.10),transparent_60%)]"
      />

      {/* Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-24 z-0 flex select-none justify-center overflow-hidden"
      >
        <span className="whitespace-nowrap text-[6rem] font-bold leading-none tracking-tighter text-white/60 sm:text-[10rem] lg:text-[14rem]">
          FIND YOUR DREAM
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 pb-16 pt-32 sm:px-6 lg:px-8">
        {/* ============ TOP 3-COLUMN GRID ============ */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* LEFT — Hero Copy + CTAs */}
          <div className="space-y-6 lg:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C83214]">
              AI-Powered Hiring Engine
            </p>

            <h1 className="text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-[#121212] sm:text-5xl">
              Your
              <span className="block text-[#C83214]">Dream Job</span>
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-[#6B7280]">
              Say goodbye to the ordinary job hunt. Discover personalized
              career opportunities that match your skills, powered by our
              smart AI engine.
            </p>

            {/* CTA row — white pill + dark pill (reference button style) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleAction("jobs")}
                className="
                  inline-flex cursor-pointer items-center gap-2 rounded-full
                  bg-[#0D0D0D] px-6 py-3 text-[13px] font-semibold text-white
                  shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                  transition-all duration-200 hover:bg-[#222] hover:-translate-y-0.5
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
                  border border-[#E5E7EB] bg-white px-6 py-3 text-[13px]
                  font-medium text-[#121212] shadow-sm
                  transition-all duration-200 hover:bg-[#F3F4F6] hover:-translate-y-0.5
                "
              >
                <span>▶ Live Pipeline</span>
              </button>
            </div>

            {/* Pipeline Preview pill */}
            <div className="flex max-w-sm items-center gap-3 rounded-full border border-[#E5E7EB] bg-white p-1.5 pr-5 shadow-[0_6px_20px_rgba(80,20,0,0.06)]">
              <button
                type="button"
                onClick={() => handleAction("demo")}
                aria-label="Preview AI hiring workflow"
                className="
                  flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center
                  rounded-full bg-[#C83214] text-white transition hover:bg-[#A5270F]
                "
              >
                <span className="ml-0.5 text-xs">▶</span>
              </button>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#121212]">
                  Live Pipeline Preview
                </p>
                <p className="truncate text-[11px] text-[#6B7280]">
                  Resume NER → Match Score → Interview
                </p>
              </div>
            </div>
          </div>

          {/* CENTER — Spotlight Card (reference white-card style) */}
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
                    className={`absolute z-20 cursor-pointer rounded-full border px-4 py-2 text-[11px] font-medium transition-all duration-200 ${pos} ${
                      isSelected
                        ? "border-[#0D0D0D] bg-[#0D0D0D] text-white shadow-[0_8px_20px_rgba(0,0,0,0.18)]"
                        : "border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#121212] hover:border-[#D1D5DB]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {/* Main white spotlight card */}
              <div className="relative z-10 mx-auto w-80 rounded-[24px] bg-white p-6 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:w-96">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-widest text-[#9CA3AF]">
                      Top Candidate Match
                    </p>
                    <p className="mt-0.5 text-lg font-semibold text-[#121212]">
                      Ayesha Tariq
                    </p>
                  </div>
                  <span className="rounded-full bg-[#FEF2F2] px-3 py-1.5 text-xs font-bold text-[#C83214]">
                    96% Fit
                  </span>
                </div>

                {/* Details */}
                <div className="mt-5 space-y-3 text-[13px]">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#6B7280]">Role</span>
                    <span className="font-medium text-[#121212]">
                      Backend / AI Engineer
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#6B7280]">CV Extraction</span>
                    <span className="font-medium text-[#121212]">
                      Python, Django, NLP
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#6B7280]">Screening Score</span>
                    <span className="font-medium text-[#121212]">8.9 / 10</span>
                  </div>
                </div>

                {/* Dark tooltip-style info box (reference black tooltip) */}
                <div className="mt-5 rounded-[16px] bg-[#0D0D0D] p-3.5 text-[11px] leading-relaxed text-white/85">
                  <span className="font-semibold text-white">
                    {selectedCallout.label}:{" "}
                  </span>
                  {selectedCallout.detail}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Metrics + Learn More */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-4 lg:items-end lg:text-right">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
                Avg. Shortlist Speed
              </p>
              <p className="mt-1 text-5xl font-bold tracking-tight text-[#121212] tabular-nums sm:text-6xl">
                3.4<span className="text-[#C83214]">x</span>
              </p>
              <p className="mt-1 text-sm text-[#6B7280]">
                Faster screening with automated scoring
              </p>
            </div>

            <div className="max-w-xs">
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#121212]">
                Signal Over Noise.
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
                Every resume, skill match, and interview answer evaluated
                consistently before human review.
              </p>
            </div>

            {/* Evaluation mini-card */}
            <div className="w-full max-w-xs rounded-[24px] bg-white p-4 shadow-[0_12px_32px_rgba(80,20,0,0.08)]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0D0D0D] text-xs font-bold text-white">
                  AI
                </div>
                <div className="text-left">
                  <p className="text-[13px] font-semibold text-[#121212]">
                    Multi-Stage Evaluation
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    CV parsing + fit ranking + interview scoring
                  </p>
                </div>
              </div>
            </div>

            <a
              href="#features"
              onClick={(e) => {
                if (onAction) {
                  e.preventDefault();
                  onAction("features");
                }
              }}
              className="
                inline-flex items-center gap-2 rounded-full border border-[#E5E7EB]
                bg-white px-6 py-3 text-[12px] font-semibold text-[#121212]
                shadow-sm transition-all duration-200 hover:bg-[#F3F4F6]
              "
            >
              Learn More ↓
            </a>
          </div>
        </div>

        {/* ============ BOTTOM FEATURE PILL STRIP ============ */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-8">
          {FEATURE_PILLS.map((pill) => (
            <span
              key={pill}
              className="
                rounded-full border border-[#E5E7EB] bg-white px-5 py-2
                text-xs font-medium text-[#6B7280] shadow-sm
                transition-all duration-200 hover:text-[#121212] hover:border-[#D1D5DB]
              "
            >
              {pill}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HEROsection;