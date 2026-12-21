"use client";

import React from "react";

const NAV_ITEMS = [
  { id: "profile", label: "My Profile" },
  { id: "resumes", label: "My Resumes" },
  { id: "applications", label: "My Applications" },
  { id: "skills", label: "My Skills" },
  { id: "qualifications", label: "My Qualifications" },
  { id: "experience", label: "My Experience" },
  { id: "languages", label: "My Languages" },
];

// ============================================================
// SVG ICON MAP (replaces emojis — crisp, consistent)
// ============================================================

const ICONS = {
  profile: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  ),
  resumes: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  applications: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <line x1="9" y1="12" x2="15" y2="12" />
      <line x1="9" y1="16" x2="13" y2="16" />
    </svg>
  ),
  skills: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
  qualifications: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <path d="M22 10L12 5 2 10l10 5 10-5z" />
      <path d="M6 12v5c0 1 2 3 6 3s6-2 6-3v-5" />
    </svg>
  ),
  experience: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  languages: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
};

// ============================================================
// SIDEBAR COMPONENT
// ============================================================

const Sidebar = ({ activeSection, setActiveSection }) => {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-[#E5E7EB] bg-white text-[#121212]">

      {/* ==========================================================
          BRAND / LOGO SECTION
      ========================================================== */}
      <div className="border-b border-[#F3F4F6] px-6 py-6">

        {/* Logo mark + brand */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#0D0D0D] text-white shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4.5 w-4.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19L12 5l8 14" />
              <path d="M8.5 15h7" />
            </svg>
          </span>

          <span className="text-[15px] font-bold tracking-tight text-[#121212]">
            Job<span className="font-medium text-[#6B7280]">Nest</span>
          </span>
        </div>

        {/* Portal pill */}
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#F7F7F8] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
          Candidate Portal
        </span>
      </div>


      {/* ==========================================================
          NAVIGATION MENU
      ========================================================== */}
      <nav className="flex-1 px-3 py-6" aria-label="Dashboard sections">

        {/* Section eyebrow */}
        <p className="mb-4 flex items-center gap-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
          Dashboard Menu
        </p>

        <ul className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`
                    group relative flex w-full items-center gap-3 rounded-full
                    px-3 py-2 text-left transition-all duration-200
                    ${
                      isActive
                        ? "bg-[#0D0D0D] text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)]"
                        : "text-[#6B7280] hover:bg-[#F7F7F8] hover:text-[#121212]"
                    }
                  `}
                >

                  {/* Icon circle */}
                  <span
                    className={`
                      flex h-8 w-8 shrink-0 items-center justify-center rounded-full
                      transition-all duration-200
                      ${
                        isActive
                          ? "bg-[#C83214] text-white"
                          : "bg-[#F7F7F8] text-[#121212] group-hover:bg-white"
                      }
                    `}
                  >
                    {ICONS[item.id]}
                  </span>

                  {/* Label */}
                  <span className="flex-1 text-[13px] font-medium">
                    {item.label}
                  </span>

                  {/* Active dot indicator */}
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                  )}

                </button>
              </li>
            );
          })}
        </ul>
      </nav>


      {/* ==========================================================
          FOOTER
      ========================================================== */}
      <div className="border-t border-[#F3F4F6] px-6 py-5">
        <p className="text-[11px] font-medium text-[#9CA3AF]">
          © {new Date().getFullYear()} JobNest
        </p>
        <p className="mt-0.5 text-[10px] text-[#D1D5DB]">
          Candidate Dashboard
        </p>
      </div>

    </aside>
  );
};

export default Sidebar;