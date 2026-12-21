"use client";

import React from "react";
import Link from "next/link";

const About = () => {
  const features = [
    {
      number: "01",
      title: "Smart Job Discovery",
      description:
        "Explore opportunities that match your skills, qualifications, experience, and career goals.",
      icon: "⌕",
    },
    {
      number: "02",
      title: "AI-Powered Recruitment",
      description:
        "Make recruitment more efficient with AI-assisted CV parsing, job description matching, and candidate evaluation.",
      icon: "✧",
    },
    {
      number: "03",
      title: "Simple Applications",
      description:
        "Manage your profile, upload your resume, and apply for relevant opportunities from one place.",
      icon: "↗",
    },
  ];

  const values = [
    {
      title: "Innovation",
      description:
        "We use modern technology and AI-powered solutions to improve the recruitment experience.",
      icon: "✦",
    },
    {
      title: "Accessibility",
      description:
        "We aim to make job searching and recruitment easier and more accessible.",
      icon: "◎",
    },
    {
      title: "Efficiency",
      description:
        "We simplify recruitment workflows so candidates and HR professionals can focus on what matters.",
      icon: "◈",
    },
  ];

  return (
    <main className="overflow-hidden bg-[#F7F4F1] text-[#121212]">

      {/* =========================================
          HERO SECTION
      ========================================= */}

      <section className="relative px-6 py-20 sm:py-28 lg:px-12">

        {/* Subtle top ambient glow (reference-inspired, very light) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(200,50,20,0.08),transparent_60%)]"
        />

        <div className="relative mx-auto max-w-7xl">

          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">

            {/* LEFT CONTENT */}
            <div>

              {/* Eyebrow pill — crimson dot */}
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                About JobNest
              </span>

              <h1 className="mt-7 max-w-2xl text-4xl font-bold leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-6xl">
                Connecting
                <span className="block text-[#C83214]">
                  Talent With
                </span>
                Opportunity.
              </h1>

              <p className="mt-7 max-w-xl text-[15px] leading-8 text-[#6B7280]">
                JobNest is a modern recruitment platform designed
                to bring job seekers and employers together.
                We combine intelligent technology with a simple
                experience to make finding the right opportunity
                and discovering the right talent easier.
              </p>

              {/* CTA row — dark charcoal primary + white secondary */}
              <div className="mt-9 flex flex-wrap gap-3">

                <Link
                  href="/jobs"
                  className="
                    inline-flex items-center gap-2 rounded-full bg-[#0D0D0D]
                    px-7 py-3.5 text-[13px] font-semibold text-white
                    shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                    transition-all duration-200 hover:bg-[#222] hover:-translate-y-0.5
                  "
                >
                  Explore Jobs <span aria-hidden="true">→</span>
                </Link>

                <Link
                  href="/Auth/Register"
                  className="
                    inline-flex items-center gap-2 rounded-full border border-[#E5E7EB]
                    bg-white px-7 py-3.5 text-[13px] font-medium text-[#121212]
                    shadow-sm transition-all duration-200 hover:bg-[#F3F4F6]
                    hover:-translate-y-0.5
                  "
                >
                  Join JobNest
                </Link>

              </div>

            </div>


            {/* RIGHT VISUAL — Stacked White Card with Dark Tooltip Inset */}
            <div className="relative">

              {/* Stacked translucent layer peek (reference credit-card stack idea) */}
              <div
                aria-hidden="true"
                className="absolute -top-3 inset-x-8 h-24 rounded-[24px] bg-white/60 shadow-[0_8px_24px_rgba(80,20,0,0.05)]"
              />
              <div
                aria-hidden="true"
                className="absolute -top-1.5 inset-x-4 h-24 rounded-[24px] bg-white/80 shadow-[0_8px_24px_rgba(80,20,0,0.06)]"
              />

              {/* Main Card */}
              <div className="relative rounded-[24px] bg-white p-8 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-10">

                {/* Card top row */}
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
                    Our Purpose
                  </p>
                  <span className="rounded-full bg-[#FEF2F2] px-3 py-1 text-[11px] font-bold text-[#C83214] tabular-nums">
                    ↗ 2026
                  </span>
                </div>

                {/* Heading */}
                <h2 className="mt-5 max-w-sm text-3xl font-semibold leading-tight tracking-tight text-[#121212] sm:text-4xl">
                  Building better connections for better careers.
                </h2>

                {/* Dark charcoal inset — reference tooltip style */}
                <div className="mt-8 flex items-center justify-between gap-4 rounded-[16px] bg-[#0D0D0D] p-5 shadow-[0_8px_20px_rgba(0,0,0,0.25)]">
                  <div>
                    <p className="text-[13px] font-semibold text-white">
                      One Platform.
                    </p>
                    <p className="mt-0.5 text-xs text-white/65">
                      Endless Possibilities.
                    </p>
                  </div>

                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl text-[#0D0D0D]">
                    ✦
                  </span>
                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          INTRODUCTION SECTION
      ========================================= */}

      <section className="bg-[#FBFAF8] px-6 py-20 sm:py-24 lg:px-12">

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">

          <div>

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C83214]">
              Who We Are
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">
              A smarter way to
              <span className="text-[#C83214]"> build careers.</span>
            </h2>

          </div>

          <div className="space-y-5">

            <p className="text-[15px] leading-8 text-[#6B7280]">
              Finding a job or selecting the right candidate can
              be challenging. JobNest aims to simplify this
              process by bringing job listings, candidate
              profiles, resumes, and recruitment tools together
              in one organized platform.
            </p>

            <p className="text-[15px] leading-8 text-[#6B7280]">
              Whether you are beginning your professional journey
              or managing recruitment for an organization,
              JobNest provides a centralized environment to
              connect opportunities with talent.
            </p>

          </div>

        </div>

      </section>


      {/* =========================================
          MISSION AND VISION
      ========================================= */}

      <section className="px-6 py-20 sm:py-24 lg:px-12">

        <div className="mx-auto max-w-7xl">

          <div className="mb-12 max-w-2xl">

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C83214]">
              Our Direction
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
              What drives JobNest
            </h2>

          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* MISSION */}
            <div className="rounded-[24px] bg-white p-8 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-10">

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0D0D0D] text-lg text-white">
                ◎
              </div>

              <h3 className="mt-6 text-2xl font-semibold tracking-tight">
                Our Mission
              </h3>

              <p className="mt-3 text-sm leading-8 text-[#6B7280]">
                Our mission is to simplify recruitment by
                connecting talented individuals with meaningful
                career opportunities and helping organizations
                discover suitable candidates through intelligent
                recruitment tools.
              </p>

            </div>


            {/* VISION */}
            <div className="rounded-[24px] bg-white p-8 shadow-[0_12px_32px_rgba(80,20,0,0.08)] sm:p-10">

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0D0D0D] text-lg text-white">
                ✧
              </div>

              <h3 className="mt-6 text-2xl font-semibold tracking-tight">
                Our Vision
              </h3>

              <p className="mt-3 text-sm leading-8 text-[#6B7280]">
                Our vision is to create a more connected and
                efficient recruitment ecosystem where technology
                helps people find the right opportunities and
                organizations build stronger teams.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          PLATFORM FEATURES
      ========================================= */}

      <section className="bg-[#FBFAF8] px-6 py-20 sm:py-24 lg:px-12">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C83214]">
              What We Offer
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
              Everything in one place.
            </h2>

            <p className="mt-4 text-[15px] leading-7 text-[#6B7280]">
              Tools and features designed to make the recruitment
              journey simpler for candidates and employers.
            </p>

          </div>


          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

            {features.map((feature) => (

              <div
                key={feature.number}
                className="
                  group rounded-[24px] bg-white p-7
                  shadow-[0_12px_32px_rgba(80,20,0,0.08)]
                  transition-all duration-200
                  hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(80,20,0,0.12)]
                "
              >

                <div className="flex items-center justify-between">

                  <span className="text-[11px] font-semibold tracking-widest text-[#9CA3AF] tabular-nums">
                    {feature.number}
                  </span>

                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0D0D0D] text-lg text-white transition-transform duration-200 group-hover:scale-105">
                    {feature.icon}
                  </span>

                </div>

                <h3 className="mt-7 text-lg font-semibold tracking-tight text-[#121212]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#6B7280]">
                  {feature.description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* =========================================
          OUR VALUES
      ========================================= */}

      <section className="px-6 py-20 sm:py-24 lg:px-12">

        <div className="mx-auto max-w-7xl">

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">

            <div>

              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C83214]">
                Our Values
              </p>

              <h2 className="mt-4 max-w-md text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">
                Principles behind everything we build.
              </h2>

              <p className="mt-5 max-w-md text-[15px] leading-8 text-[#6B7280]">
                Our approach is guided by making recruitment
                experiences more helpful, organized, and
                technology-driven.
              </p>

            </div>


            <div className="space-y-3">

              {values.map((value) => (

                <div
                  key={value.title}
                  className="
                    flex gap-4 rounded-[20px] border border-[#F3F4F6] bg-white p-5
                    shadow-[0_6px_20px_rgba(80,20,0,0.05)]
                    transition-all duration-200 hover:-translate-y-0.5
                    hover:shadow-[0_12px_30px_rgba(80,20,0,0.08)]
                  "
                >

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0D0D0D] text-base text-white">
                    {value.icon}
                  </div>

                  <div>

                    <h3 className="text-[15px] font-semibold text-[#121212]">
                      {value.title}
                    </h3>

                    <p className="mt-1.5 text-sm leading-7 text-[#6B7280]">
                      {value.description}
                    </p>

                  </div>

                </div>

              ))}

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          CALL TO ACTION
      ========================================= */}

      <section className="px-6 pb-20 sm:pb-24 lg:px-12">

        <div className="mx-auto max-w-7xl">

          {/* Small trust strip (reference-style pill badges) */}
          <div className="mb-5 flex flex-wrap items-center justify-center gap-2.5">
            <span className="rounded-full border border-[#E5E7EB] bg-white px-4 py-1.5 text-[11px] font-medium text-[#6B7280] shadow-sm">
              ✦ AI-Powered
            </span>
            <span className="rounded-full border border-[#E5E7EB] bg-white px-4 py-1.5 text-[11px] font-medium text-[#6B7280] shadow-sm">
              ✦ Built for Everyone
            </span>
            <span className="rounded-full border border-[#E5E7EB] bg-white px-4 py-1.5 text-[11px] font-medium text-[#6B7280] shadow-sm">
              ✦ 3.4x Faster Screening
            </span>
          </div>

          {/* Dark CTA block — matches reference charcoal */}
          <div className="overflow-hidden rounded-[28px] bg-[#0D0D0D] px-7 py-14 text-center shadow-[0_25px_60px_rgba(0,0,0,0.25)] sm:px-12 sm:py-20">

            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
              Start Your Journey
            </span>

            <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-bold leading-tight tracking-[-0.02em] text-white sm:text-5xl">
              Your next opportunity starts here.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-white/65">
              Discover opportunities, showcase your skills, and
              take the next step in your professional journey with
              JobNest.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-3">

              <Link
                href="/jobs"
                className="
                  inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5
                  text-[13px] font-semibold text-[#121212]
                  shadow-[0_8px_24px_rgba(0,0,0,0.3)]
                  transition-all duration-200 hover:bg-white/90 hover:-translate-y-0.5
                "
              >
                Find Jobs <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/Auth/Register"
                className="
                  inline-flex items-center gap-2 rounded-full border border-white/25
                  bg-white/10 px-8 py-3.5 text-[13px] font-medium text-white
                  backdrop-blur-md transition-all duration-200 hover:bg-white/20
                  hover:-translate-y-0.5
                "
              >
                Create Account
              </Link>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
};

export default About;