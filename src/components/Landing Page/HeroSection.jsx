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
      className="relative flex min-h-screen items-center overflow-hidden bg-[#EAEAE8] text-[#1A1817]"
    >
      {/* Background Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-20 z-0 flex select-none justify-center overflow-hidden"
      >
        <span className="whitespace-nowrap text-[6rem] font-black leading-none tracking-tighter text-white/45 sm:text-[10rem] lg:text-[14rem]">
          FIND YOUR DREAM
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-32 sm:px-6 lg:px-8">
        {/* Main Grid */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">

          {/* Left Column */}
          <div className="flex flex-col justify-between space-y-8 lg:col-span-4">
            <div className="space-y-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#766B63]">
                AI-Powered Hiring Engine
              </p>

              <h1 className="text-5xl font-bold leading-[1.05] tracking-tight text-[#1A1817] sm:text-6xl">
                YOUR
                <span className="block text-[#938D86]">DREAM JOB</span>
              </h1>

              <p className="max-w-md text-sm leading-relaxed text-[#716D68]">
                Say goodbye to the ordinary job hunt. Discover personalized
                career opportunities that match your skills, powered by our
                smart AI engine.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleAction("jobs")}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#281E1C] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_24px_rgba(40,30,28,0.16)] transition-all duration-300 hover:scale-105 hover:bg-[#493832]"
                >
                  <span>Explore Jobs</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>

            {/* Live Pipeline Preview */}
            <div className="flex max-w-sm items-center gap-4 rounded-[2rem] border border-white/70 bg-white/55 p-2 pr-6 shadow-[0_8px_30px_rgba(40,30,28,0.04)] backdrop-blur-xl">
              <button
                type="button"
                onClick={() => handleAction("demo")}
                aria-label="Preview AI hiring workflow"
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#281E1C] text-white transition-all duration-300 hover:bg-[#493832]"
              >
                <span className="ml-0.5 text-sm">&#9654;</span>
              </button>

              <div className="min-w-0">
                <p className="text-sm font-bold text-[#281E1C]">
                  Live Pipeline Preview
                </p>
                <p className="truncate text-xs font-medium text-[#89837D]">
                  Resume NER &rarr; Match Score &rarr; Interview
                </p>
              </div>
            </div>
          </div>

          {/* Center Column */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-4">
            <div className="relative w-full max-w-sm pb-6 pt-4">

              {/* Floating Callout Pills */}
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
                        ? "scale-105 border-[#281E1C] bg-[#281E1C] text-white shadow-[0_8px_25px_rgba(40,30,28,0.18)]"
                        : "border-white/80 bg-[#F8F7F4]/85 text-[#514943] hover:scale-105 hover:bg-white"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {/* Spotlight Card */}
              <div className="relative z-10 mx-auto w-80 rounded-[2.5rem] border border-white/80 bg-[#F8F7F4]/85 p-7 shadow-[0_20px_50px_rgba(40,30,28,0.08)] backdrop-blur-2xl sm:w-96">
                <div className="flex items-center justify-between border-b border-[#DDD8D2] pb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#938C85]">
                      Top Candidate Match
                    </p>

                    <p className="text-lg font-extrabold text-[#281E1C]">
                      Ayesha Tariq
                    </p>
                  </div>

                  <span className="rounded-full border border-[#DDD3CA] bg-[#EAE3DC] px-3 py-1.5 text-xs font-black text-[#514038]">
                    96% Fit
                  </span>
                </div>

                <div className="mt-5 space-y-3.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#89837D]">Role</span>
                    <span className="text-right font-bold text-[#281E1C]">
                      Backend / AI Engineer
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-[#89837D]">CV Extraction</span>
                    <span className="text-right font-bold text-[#281E1C]">
                      Python, Django, NLP
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-[#89837D]">Screening Score</span>
                    <span className="text-right font-bold text-[#281E1C]">
                      8.9 / 10
                    </span>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-white/90 bg-white/65 p-4 text-xs leading-relaxed text-[#716B65]">
                  <span className="font-black text-[#281E1C]">
                    {selectedCallout.label}:{" "}
                  </span>
                  {selectedCallout.detail}
                </div>
              </div>

              {/* Pedestal Base */}
              <div
                aria-hidden="true"
                className="mx-auto -mt-4 h-16 w-64 rounded-b-[2rem] border-x border-b border-white/70 bg-gradient-to-b from-white/50 to-white/15 shadow-inner backdrop-blur-sm sm:w-72"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col justify-between space-y-8 lg:col-span-4 lg:items-end lg:text-right">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#89837D]">
                Avg. Shortlist Speed
              </p>

              <p className="text-6xl font-black tracking-tighter text-[#281E1C]">
                3.4<span className="text-[#947F72]">x</span>
              </p>

              <p className="text-sm font-medium text-[#89837D]">
                Faster screening with automated scoring
              </p>
            </div>

            <div className="max-w-xs space-y-3">
              <h2 className="text-sm font-black uppercase tracking-[0.16em] text-[#281E1C]">
                Signal Over Noise.
              </h2>

              <p className="text-xs font-medium leading-relaxed text-[#716D68]">
                Every resume, skill match, and interview answer evaluated
                consistently before human review.
              </p>
            </div>

            {/* Evaluation Card */}
            <div className="w-full max-w-xs rounded-3xl border border-white/70 bg-white/55 p-4 text-left shadow-[0_8px_30px_rgba(40,30,28,0.04)] backdrop-blur-md">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#281E1C] text-sm font-black text-[#DED4CB]">
                  AI
                </div>

                <div>
                  <p className="text-sm font-bold text-[#281E1C]">
                    Multi-Stage Evaluation
                  </p>

                  <p className="text-[11px] font-medium text-[#89837D]">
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
              className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/55 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#281E1C] shadow-sm backdrop-blur-md transition-all duration-300 hover:bg-white"
            >
              <span>Learn More</span>
              <span aria-hidden="true">&darr;</span>
            </a>
          </div>
        </div>

        {/* Bottom Feature Strip */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#281E1C]/10 pt-8">
          {FEATURE_PILLS.map((pill) => (
            <span
              key={pill}
              className="rounded-full border border-white/80 bg-white/50 px-6 py-2 text-xs font-bold text-[#716B65] shadow-sm backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-[#281E1C]"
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