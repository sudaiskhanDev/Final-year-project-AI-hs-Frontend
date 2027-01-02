"use client";

import React from "react";

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: "layout-dashboard",
  },
  {
    id: "post-job",
    label: "Post a Job",
    icon: "briefcase-business",
  },
  {
    id: "applications",
    label: "Applications",
    icon: "files",
  },
  {
    id: "master-data",
    label: "Master Data",
    icon: "database",
  },
  {
    id: "profile",
    label: "My Profile",
    icon: "user-round",
  },
];

const ICONS = {
  "layout-dashboard": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="5" rx="2" />
      <rect x="13" y="10" width="8" height="11" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
    </svg>
  ),

  "briefcase-business": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 12h18" />
      <path d="M10 12v2h4v-2" />
    </svg>
  ),

  files: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M14 2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h8" />
      <path d="M8 9h2" />
    </svg>
  ),

  database: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
      <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
    </svg>
  ),

  "user-round": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  ),
};

const Sidebar = ({ activeSection, setActiveSection }) => {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-[#E8E3DF] bg-white">

      {/* Logo */}
      <div className="flex h-[76px] shrink-0 items-center border-b border-[#F0ECE9] px-7">
        <h1 className="text-2xl font-bold tracking-tight text-[#281E1C]">
          Job<span className="text-[#C83214]">Nest</span>
        </h1>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-7">
        <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-gray-400">
          Workspace
        </p>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#281E1C] text-white shadow-sm"
                    : "text-gray-500 hover:bg-[#F7F4F1] hover:text-[#281E1C]"
                }`}
              >
                <span className="h-5 w-5 shrink-0">
                  {ICONS[item.icon]}
                </span>

                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-[#F0ECE9] p-5">
        <p className="text-xs font-medium text-[#514743]">
          JobNest HR Workspace
        </p>

        <p className="mt-1 text-[11px] text-gray-400">
          Recruitment Management
        </p>
      </div>

    </aside>
  );
};

export default Sidebar;