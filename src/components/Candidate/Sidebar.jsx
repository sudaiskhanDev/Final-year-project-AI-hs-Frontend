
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
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col shrink-0">

      {/* Logo */}
      <div className="px-6 py-6 border-b border-slate-700">
        <h2 className="text-2xl font-bold tracking-wide">
          JobNest
        </h2>

        <p className="text-xs text-slate-400 mt-1">
          Candidate Portal
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">

        <p className="text-xs uppercase tracking-wider text-slate-400 px-3 mb-4">
          Dashboard Menu
        </p>

        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
              activeSection === item.id
                ? "bg-blue-600 text-white shadow-lg"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <span className="text-lg">
              {item.icon}
            </span>

            <span className="text-sm font-medium">
              {item.label}
            </span>
          </button>
        ))}

      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-700">
        <p className="text-xs text-slate-400">
          JobNest Candidate Dashboard
        </p>
      </div>

    </aside>
  );
};

export default Sidebar;
