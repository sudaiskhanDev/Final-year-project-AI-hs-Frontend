
"use client";

import React, { useState } from "react";

import Sidebar from "@/components/Candidate/Sidebar";
import Experience from "@/components/Candidate/Experience";
import Languages from "@/components/Candidate/Languages";
import Profile from "@/components/Candidate/Profile";
import Qqualifications from "@/components/Candidate/Qqualifications";
import Resumes from "@/components/Candidate/Resumes";
import Skills from "@/components/Candidate/Skills";
import NavBar from "@/components/Landing Page/NavBar";

const Page = () => {
  const [activeSection, setActiveSection] = useState("profile");

  const renderSection = () => {
    switch (activeSection) {
      case "profile":
        return <Profile />;
      case "resumes":
        return <Resumes />;
      case "skills":
        return <Skills />;
      case "qualifications":
        return <Qqualifications />;
      case "experience":
        return <Experience />;
      case "languages":
        return <Languages />;
      default:
        return <Profile />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Top Navbar */}
      <NavBar />

      {/* Dashboard Layout */}
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <Sidebar
          activeSection={activeSection}
          setActiveSection={setActiveSection}
        />

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-6 md:p-8 overflow-x-hidden">

          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800">
              Candidate Dashboard
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Manage your profile, resumes, skills and qualifications.
            </p>
          </div>

          {/* Dynamic Section */}
          <div className="w-full">
            {renderSection()}
          </div>

        </main>
      </div>
    </div>
  );
};

export default Page;
