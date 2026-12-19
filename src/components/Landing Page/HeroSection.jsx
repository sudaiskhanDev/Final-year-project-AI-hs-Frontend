"use client";

import React, { useState } from "react";

const CALLOUTS = [
  {
    id: "parser",
    label: "AI CV Parser",
    detail: "Extracts skills, experience & entities in under 1.2s",
    positionClass: "top-8 -left-4 sm:-left-12",
  },
  {
    id: "matching",
    label: "96% JD Match",
    detail: "Semantic + structured fit scoring against job role",
    positionClass: "top-1/2 -right-4 sm:-right-14 -translate-y-1/2",
  },
  {
    id: "screening",
    label: "AI Interview & Scoring",
    detail: "Automated question generation & response evaluation",
    positionClass: "bottom-12 -left-4 sm:-left-10",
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
    if (onAction) {
      onAction(target);
    }
  };

  return (
    <section
      id="home"
      aria-label="JobNest Hero Section"
      className="relative overflow-hidden bg-[#E5E9F0] text-neutral-950 min-h-screen flex items-center"
    >
      {/* Huge Background Watermark - Reference image style */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-20 flex justify-center overflow-hidden z-0"
      >
        <span className="whitespace-nowrap text-[6rem] sm:text-[10rem] lg:text-[14rem] font-black tracking-tighter text-white/40 leading-none">
          FIND YOUR DREAM
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-32 pb-16 sm:px-6 lg:px-8">
        {/* Main Asymmetric Grid */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          
          {/* Left Column: Headline & CTA */}
          <div className="flex flex-col justify-between space-y-8 lg:col-span-4">
            <div className="space-y-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-600">
                AI-Powered Hiring Engine
              </p>

              <h1 className="text-5xl font-bold tracking-tight text-neutral-900 sm:text-6xl leading-[1.05]">
                YOUR
                <span className="block text-neutral-400">DREAM JOB</span>
              </h1>

              <p className="max-w-md text-sm leading-relaxed text-neutral-600">
                Say goodbye to the ordinary job hunt. Discover personalized career opportunities that match your skills, powered by our smart AI engine.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleAction("jobs")}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-neutral-950 px-8 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-lg transition hover:bg-blue-600 hover:scale-105"
                >
                  <span>Explore Jobs</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>

            {/* Bottom-Left Compact Preview Card - Glassmorphism */}
            <div className="flex items-center gap-4 rounded-[2rem] border border-white/60 bg-white/50 p-2 pr-6 backdrop-blur-xl shadow-sm max-w-sm">
              <button
                type="button"
                onClick={() => handleAction("demo")}
                aria-label="Preview AI hiring workflow"
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-neutral-900 text-white transition hover:bg-blue-600"
              >
                <span className="ml-0.5 text-sm">&#9654;</span>
              </button>
              <div className="min-w-0">
                <p className="text-sm font-bold text-neutral-900">
                  Live Pipeline Preview
                </p>
                <p className="truncate text-xs text-neutral-500 font-medium">
                  Resume NER &rarr; Match Score &rarr; Interview
                </p>
              </div>
            </div>
          </div>

          {/* Center Column: Glass Spotlight Card */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-4">
            <div className="relative w-full max-w-sm pt-4 pb-6">
              
              {/* Floating Glassmorphic Callout Pills */}
              {CALLOUTS.map((item) => {
                const isSelected = item.id === activeCallout;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveCallout(item.id)}
                    className={`absolute z-20 cursor-pointer rounded-full border px-4 py-2 text-[11px] font-bold backdrop-blur-md transition-all duration-300 ${
                      item.positionClass
                    } ${
                      isSelected
                        ? "border-neutral-900 bg-neutral-900 text-white shadow-xl scale-105"
                        : "border-white/80 bg-white/70 text-neutral-700 hover:bg-white hover:scale-105"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {/* Spotlight Card - Premium Glass Look */}
              <div className="relative z-10 mx-auto w-80 sm:w-96 rounded-[2.5rem] border border-white/60 bg-white/80 p-7 shadow-[0_20px_50px_rgb(0,0,0,0.05)] backdrop-blur-2xl">
                <div className="flex items-center justify-between border-b border-neutral-200/60 pb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                      Top Candidate Match
                    </p>
                    <p className="text-lg font-extrabold text-neutral-900">
                      Ayesha Tariq
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-100 px-3 py-1.5 text-xs font-black text-blue-700">
                    96% Fit
                  </span>
                </div>

                <div className="mt-5 space-y-3.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Role</span>
                    <span className="font-bold text-neutral-900">
                      Backend / AI Engineer
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">CV Extraction</span>
                    <span className="font-bold text-neutral-900">
                      Python, Django, NLP
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Screening Score</span>
                    <span className="font-bold text-neutral-900">
                      8.9 / 10
                    </span>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-white/60 p-4 text-xs text-neutral-700 border border-white/80">
                  <span className="font-black text-neutral-900">
                    {selectedCallout.label}:{" "}
                  </span>
                  {selectedCallout.detail}
                </div>
              </div>

              {/* Pedestal / Plinth Base - Glass style */}
              <div
                aria-hidden="true"
                className="mx-auto -mt-4 h-16 w-64 sm:w-72 rounded-b-[2rem] bg-gradient-to-b from-white/40 to-white/10 shadow-inner border-x border-b border-white/40 backdrop-blur-sm"
              />
            </div>
          </div>

          {/* Right Column: Metric Callout */}
          <div className="flex flex-col justify-between space-y-8 lg:col-span-4 lg:items-end lg:text-right">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
                Avg. Shortlist Speed
              </p>
              <p className="text-6xl font-black tracking-tighter text-neutral-900">
                3.4<span className="text-blue-600">x</span>
              </p>
              <p className="text-sm font-medium text-neutral-500">
                Faster screening with automated scoring
              </p>
            </div>

            <div className="space-y-3 max-w-xs">
              <h2 className="text-sm font-black uppercase tracking-[0.16em] text-neutral-900">
                Signal Over Noise.
              </h2>
              <p className="text-xs leading-relaxed text-neutral-600 font-medium">
                Every resume, skill match, and interview answer evaluated
                consistently before human review.
              </p>
            </div>

            {/* Compact Snapshot Card - Glass Style */}
            <div className="w-full max-w-xs rounded-3xl border border-white/60 bg-white/50 p-4 text-left shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-neutral-900 text-sm font-black text-blue-400">
                  AI
                </div>
                <div>
                  <p className="text-sm font-bold text-neutral-900">
                    Multi-Stage Evaluation
                  </p>
                  <p className="text-[11px] text-neutral-500 font-medium">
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
              className="inline-flex items-center gap-2 rounded-full bg-white/50 border border-white/60 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-900 backdrop-blur-md transition hover:bg-white"
            >
              <span>Learn More</span>
              <span aria-hidden="true">&darr;</span>
            </a>
          </div>
        </div>

        {/* Bottom Feature Strip - Glass Pills */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-black/5 pt-8">
          {FEATURE_PILLS.map((pill) => (
            <span
              key={pill}
              className="rounded-full border border-white/60 bg-white/40 px-6 py-2 text-xs font-bold text-neutral-600 backdrop-blur-md shadow-sm"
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