
"use client";

import React from "react";

const NAV_ITEMS = [
  { id: "profile", label: "My Profile", icon: "👤" },
  { id: "resumes", label: "My Resumes", icon: "📄" },
  { id: "applications", label: "My Applications", icon: "📋" },
  { id: "skills", label: "My Skills", icon: "💻" },
  { id: "qualifications", label: "My Qualifications", icon: "🎓" },
  { id: "experience", label: "My Experience", icon: "💼" },
  { id: "languages", label: "My Languages", icon: "🌐" },
];

const Sidebar = ({ activeSection, setActiveSection }) => {
  return (
    <aside className="w-64 min-h-screen shrink-0 flex flex-col border-r border-[#DCD9D4] bg-[#F3F2EF] text-[#281E1C]">

      {/* LOGO */}
      <div className="px-6 py-7 border-b border-[#E2DFDA]">

        <h2 className="text-2xl font-semibold tracking-tight text-[#281E1C]">
          JobNest
        </h2>

        <p className="mt-1.5 text-xs font-medium tracking-wide text-[#89837D]">
          Candidate Portal
        </p>

      </div>


      {/* NAVIGATION */}
      <nav className="flex-1 px-4 py-7 space-y-2">

        <p className="px-3 mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A09891]">
          Dashboard Menu
        </p>

        {NAV_ITEMS.map((item) => {

          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`group relative w-full flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all duration-200 ${
                isActive
                  ? "bg-[#281E1C] text-white shadow-[0_6px_18px_rgba(40,30,28,0.14)]"
                  : "text-[#716B65] hover:bg-white/80 hover:text-[#281E1C]"
              }`}
            >

              {/* ACTIVE INDICATOR */}
              {isActive && (
                <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#D8C9BD]" />
              )}

              {/* ICON */}
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg transition ${
                isActive
                  ? "bg-white/10"
                  : "bg-[#E9E6E1] group-hover:bg-[#E2DDD6]"
              }`}>
                {item.icon}
              </span>

              {/* LABEL */}
              <span className="text-sm font-medium">
                {item.label}
              </span>

            </button>
          );
        })}

      </nav>


      {/* FOOTER */}
      <div className="px-6 py-5 border-t border-[#E2DFDA]">

        <p className="text-[11px] font-medium tracking-wide text-[#968E86]">
          JobNest Candidate Dashboard
        </p>

      </div>

    </aside>
  );
};

export default Sidebar;
