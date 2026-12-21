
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
    <main className="bg-[#EAEAE8] text-[#281E1C] overflow-hidden">

      {/* =========================================
          HERO SECTION
      ========================================= */}

      <section className="relative px-6 py-20 sm:py-28 lg:px-12">

        <div className="mx-auto max-w-7xl">

          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">

            {/* LEFT CONTENT */}
            <div>

              <span className="inline-flex items-center rounded-full border border-[#D5D0C9] bg-white/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#7D746D]">
                About JobNest
              </span>

              <h1 className="mt-7 max-w-2xl text-4xl font-semibold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
                Connecting
                <span className="block text-[#8A7569]">
                  Talent With
                </span>
                Opportunity.
              </h1>

              <p className="mt-7 max-w-xl text-base leading-8 text-[#716B65]">
                JobNest is a modern recruitment platform designed
                to bring job seekers and employers together.
                We combine intelligent technology with a simple
                experience to make finding the right opportunity
                and discovering the right talent easier.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">

                <Link
                  href="/jobs"
                  className="rounded-full bg-[#281E1C] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#281E1C]/10 transition hover:-translate-y-0.5 hover:bg-[#40312D]"
                >
                  Explore Jobs →
                </Link>

                <Link
                  href="/Auth/Register"
                  className="rounded-full border border-[#CFC8C0] bg-white/50 px-8 py-3.5 text-sm font-semibold text-[#40332D] transition hover:bg-white"
                >
                  Join JobNest
                </Link>

              </div>

            </div>


            {/* RIGHT VISUAL */}
            <div className="relative">

              <div className="relative overflow-hidden rounded-[36px] border border-white/80 bg-gradient-to-br from-[#D9D3CC] via-[#C9BEB4] to-[#A9988C] p-8 shadow-[0_30px_70px_rgba(40,30,28,0.10)] sm:p-12">

                {/* Decorative circles */}
                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/30" />

                <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/30" />

                <div className="relative z-10 flex min-h-[340px] flex-col justify-between sm:min-h-[390px]">

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#65564D]">
                      Our Purpose
                    </p>

                    <h2 className="mt-5 max-w-sm text-3xl font-semibold leading-tight tracking-tight text-[#281E1C] sm:text-4xl">
                      Building better connections for better careers.
                    </h2>
                  </div>

                  <div className="flex items-end justify-between">

                    <div>
                      <p className="text-sm font-medium text-[#5D5149]">
                        One Platform.
                      </p>

                      <p className="mt-1 text-sm text-[#74655C]">
                        Endless Possibilities.
                      </p>
                    </div>

                    <div className="flex h-20 w-20 items-center justify-center rounded-[26px] border border-white/50 bg-white/30 text-4xl text-[#281E1C] shadow-lg backdrop-blur-xl sm:h-24 sm:w-24">
                      ✦
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          INTRODUCTION SECTION
      ========================================= */}

      <section className="bg-[#F5F4F1] px-6 py-20 sm:py-24 lg:px-12">

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">

          <div>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#95867A]">
              Who We Are
            </p>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              A smarter way to
              <span className="text-[#927D70]">
                {" "}build careers.
              </span>
            </h2>

          </div>

          <div className="space-y-5">

            <p className="text-sm leading-8 text-[#716B65] sm:text-base">
              Finding a job or selecting the right candidate can
              be challenging. JobNest aims to simplify this
              process by bringing job listings, candidate
              profiles, resumes, and recruitment tools together
              in one organized platform.
            </p>

            <p className="text-sm leading-8 text-[#716B65] sm:text-base">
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

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#95867A]">
              Our Direction
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              What drives JobNest
            </h2>

          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            {/* MISSION */}
            <div className="rounded-[30px] border border-white/80 bg-white/65 p-8 shadow-[0_12px_35px_rgba(40,30,28,0.04)] sm:p-10">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAE5DF] text-2xl text-[#493831]">
                ◎
              </div>

              <h3 className="mt-7 text-2xl font-semibold">
                Our Mission
              </h3>

              <p className="mt-4 text-sm leading-8 text-[#716B65]">
                Our mission is to simplify recruitment by
                connecting talented individuals with meaningful
                career opportunities and helping organizations
                discover suitable candidates through intelligent
                recruitment tools.
              </p>

            </div>


            {/* VISION */}
            <div className="rounded-[30px] border border-white/80 bg-white/65 p-8 shadow-[0_12px_35px_rgba(40,30,28,0.04)] sm:p-10">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAE5DF] text-2xl text-[#493831]">
                ✧
              </div>

              <h3 className="mt-7 text-2xl font-semibold">
                Our Vision
              </h3>

              <p className="mt-4 text-sm leading-8 text-[#716B65]">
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

      <section className="bg-[#F5F4F1] px-6 py-20 sm:py-24 lg:px-12">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#95867A]">
              What We Offer
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything in one place.
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#827A73]">
              Tools and features designed to make the recruitment
              journey simpler for candidates and employers.
            </p>

          </div>


          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

            {features.map((feature) => (

              <div
                key={feature.number}
                className="group rounded-[28px] border border-white bg-white/70 p-7 shadow-[0_10px_30px_rgba(40,30,28,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(40,30,28,0.08)] sm:p-8"
              >

                <div className="flex items-center justify-between">

                  <span className="text-xs font-semibold tracking-widest text-[#A1978D]">
                    {feature.number}
                  </span>

                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAE5DF] text-2xl text-[#493831]">
                    {feature.icon}
                  </span>

                </div>

                <h3 className="mt-8 text-xl font-semibold tracking-tight text-[#281E1C]">
                  {feature.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#827A73]">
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

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#95867A]">
                Our Values
              </p>

              <h2 className="mt-4 max-w-md text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Principles behind everything we build.
              </h2>

              <p className="mt-5 max-w-md text-sm leading-8 text-[#827A73]">
                Our approach is guided by making recruitment
                experiences more helpful, organized, and
                technology-driven.
              </p>

            </div>


            <div className="space-y-4">

              {values.map((value, index) => (

                <div
                  key={value.title}
                  className="flex gap-5 rounded-[22px] border border-white/80 bg-white/55 p-5 transition hover:bg-white/85 sm:p-6"
                >

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAE5DF] text-xl text-[#493831]">
                    {value.icon}
                  </div>

                  <div>

                    <h3 className="text-base font-semibold text-[#281E1C]">
                      {value.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-[#827A73]">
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

        <div className="mx-auto max-w-7xl overflow-hidden rounded-[34px] bg-gradient-to-br from-[#281E1C] via-[#342723] to-[#493831] px-7 py-14 text-center shadow-[0_25px_60px_rgba(40,30,28,0.14)] sm:px-12 sm:py-20">

          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D5C5B9]">
            Start Your Journey
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-[#FAF8F5] sm:text-5xl">
            Your next opportunity starts here.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#D1C3B9]">
            Discover opportunities, showcase your skills, and
            take the next step in your professional journey with
            JobNest.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">

            <Link
              href="/jobs"
              className="rounded-full bg-[#F5F1EC] px-8 py-3.5 text-sm font-semibold text-[#281E1C] transition hover:-translate-y-0.5 hover:bg-white"
            >
              Find Jobs →
            </Link>

            <Link
              href="/Auth/Register"
              className="rounded-full border border-white/25 bg-white/10 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Create Account
            </Link>

          </div>

        </div>

      </section>

    </main>
  );
};

export default About;
