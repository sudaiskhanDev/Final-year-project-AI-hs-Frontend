
"use client";

import React, { useState } from "react";

import Sidebar from "@/components/Candidate/Sidebar";
import Applications from "@/components/Candidate/Applications";
import Experience from "@/components/Candidate/Experience";
import Languages from "@/components/Candidate/Languages";
import Notifications from "@/components/Candidate/Notifications";
import Profile from "@/components/Candidate/Profile";
import Qqualifications from "@/components/Candidate/Qqualifications";
import Resumes from "@/components/Candidate/Resumes";
import Skills from "@/components/Candidate/Skills";
import NavBar from "@/components/Landing Page/NavBar";

const Page = () => {
  const [activeSection, setActiveSection] = useState("profile");

  // Section Components
  const renderSection = () => {
    switch (activeSection) {
      case "profile":
        return <Profile />;

      case "resumes":
        return <Resumes />;

      case "applications":
        return <Applications />;

      case "notifications":
        return <Notifications />;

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

  // Dynamic Section Titles
  const sectionTitles = {
    profile: {
      title: "My Profile",
      description:
        "Manage your personal information and profile details.",
    },

    resumes: {
      title: "My Resumes",
      description:
        "Upload, view and manage your resumes.",
    },

    applications: {
      title: "My Applications",
      description:
        "Track the jobs you have applied for and monitor your application status.",
    },

    notifications: {
      title: "My Notifications",
      description:
        "View and manage updates about your job applications.",
    },

    skills: {
      title: "My Skills",
      description:
        "Manage your professional skills and expertise.",
    },

    qualifications: {
      title: "My Qualifications",
      description:
        "Manage your educational qualifications.",
    },

    experience: {
      title: "My Experience",
      description:
        "Manage your professional work experience.",
    },

    languages: {
      title: "My Languages",
      description:
        "Manage your languages and proficiency levels.",
    },
  };

  const currentSection =
    sectionTitles[activeSection] || sectionTitles.profile;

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

          {/* Dynamic Page Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800">
              {currentSection.title}
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              {currentSection.description}
            </p>
          </div>

          {/* Selected Dashboard Section */}
          <div className="w-full">
            {renderSection()}
          </div>

        </main>
      </div>
    </div>
  );
};

export default Page;
