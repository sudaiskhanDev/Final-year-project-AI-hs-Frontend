
"use client";

import React, { useState } from "react";
import NavBar from "@/components/Landing Page/NavBar";
import Sidebar from "@/components/HR/Sidebar";
import Profile from "@/components/HR/Profile";
import MasterData from "@/components/HR/MasterData";
import PostJob from "@/components/HR/PostJob";
import Applications from "@/components/HR/Applications";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "master-data", label: "Master Data" },
  { id: "my-jobs", label: "My Jobs" },
  { id: "post-job", label: "Post a Job" },
  { id: "applications", label: "Applications" },
  { id: "shortlisted", label: "Shortlisted Candidates" },
  { id: "evaluations", label: "Interview Evaluations" },
  { id: "profile", label: "My Profile" },
];

export default function HRDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");

  const activeItem = NAV_ITEMS.find(
    (item) => item.id === activeSection
  );

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div>
            <h2 className="text-2xl font-semibold text-[#281E1C]">
              Dashboard Overview
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Welcome to your JobNest HR workspace.
            </p>
          </div>
        );

      case "master-data":
        return <MasterData />;

      case "post-job":
        return <PostJob />;

      case "applications":
        return <Applications />;

      case "profile":
        return <Profile />;

      case "my-jobs":
        return <SectionPlaceholder title="My Jobs" />;

      case "shortlisted":
        return <SectionPlaceholder title="Shortlisted Candidates" />;

      case "evaluations":
        return <SectionPlaceholder title="Interview Evaluations" />;

      default:
        return <SectionPlaceholder title="Dashboard" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4F1] text-[#281E1C]">

      {/* Global Navigation Bar */}
      <NavBar />

      {/* HR Sidebar */}
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />

      {/* Main Dashboard Content */}
      <main className="min-h-screen pl-[260px]">

        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E8E3DF] bg-white/90 px-8 backdrop-blur-xl">

          <div>
            <h2 className="text-lg font-semibold">
              {activeItem?.label}
            </h2>

            <p className="mt-0.5 text-xs text-gray-400">
              JobNest / HR Workspace
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0EAE6] text-sm font-semibold text-[#281E1C]">
              HR
            </div>

            <span className="text-sm font-medium text-[#281E1C]">
              HR Account
            </span>
          </div>

        </header>

        <div className="p-8">
          {renderSection()}
        </div>

      </main>
    </div>
  );
}

function SectionPlaceholder({ title }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-[#281E1C]">
        {title}
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        This section will be integrated in the next steps.
      </p>
    </div>
  );
}
