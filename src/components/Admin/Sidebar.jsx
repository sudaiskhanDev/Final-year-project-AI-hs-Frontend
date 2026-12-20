
"use client";

import React from "react";

const Sidebar = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    { id: "users", label: "Manage Users", icon: "♙" },
    { id: "hr-profiles", label: "HR Profiles", icon: "▤" },
    { id: "candidate-profiles", label: "Candidate Profiles", icon: "♧" },
    { id: "candidate-information", label: "Candidate Information", icon: "▣" },
    { id: "master-data", label: "Master Data", icon: "▦" },
    { id: "recruitment", label: "Recruitment", icon: "▣" },
  ];

  return (
    <aside className="w-64 min-h-screen p-5 bg-[#EAEAE8]">
      <div className="h-full min-h-[calc(100vh-40px)] rounded-[28px] bg-white/65 backdrop-blur-xl border border-white/80 shadow-[0_20px_40px_rgba(0,0,0,0.05)] p-5 flex flex-col">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 rounded-2xl bg-[#281E1C] flex items-center justify-center">
            <span className="text-white text-xl font-bold">d</span>
          </div>

          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#1A1817]">
              JobNest
            </h2>
            <p className="text-xs text-[#7D7B78]">
              Admin Workspace
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.15em] font-semibold text-[#7D7B78] px-3 mb-4">
            Workspace
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#281E1C] text-white shadow-[0_8px_20px_rgba(40,30,28,0.12)]"
                      : "text-[#7D7B78] hover:bg-white/80 hover:text-[#1A1817]"
                  }`}
                >
                  <span className="text-lg w-5 text-center">
                    {item.icon}
                  </span>

                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom */}
        <div className="mt-auto pt-6">
          <div className="border-t border-[#1A1817]/10 pt-5">
            <div className="rounded-2xl bg-white/60 border border-white/80 p-4">
              <p className="text-sm font-semibold text-[#1A1817]">
                JobNest Admin
              </p>
              <p className="text-xs text-[#7D7B78] mt-1">
                Manage your platform
              </p>
            </div>
          </div>
        </div>

      </div>
    </aside>
  );
};

export default Sidebar;
