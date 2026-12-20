
"use client";

import React, { useState } from "react";

import Resumes from "./Resumes";
import Experiences from "./Experiences";
import CandidateSkills from "./CandidateSkills";
import CandidateQualifications from "./CandidateQualifications";
import CandidateLanguages from "./CandidateLanguages";

const CandidateInformation = () => {
  const [activeTab, setActiveTab] = useState("resumes");

  const tabs = [
    { id: "resumes", label: "Resumes" },
    { id: "experiences", label: "Experiences" },
    { id: "skills", label: "Skills" },
    { id: "qualifications", label: "Qualifications" },
    { id: "languages", label: "Languages" },
  ];

  const renderTab = () => {
    switch (activeTab) {
      case "resumes":
        return <Resumes />;

      case "experiences":
        return <Experiences />;

      case "skills":
        return <CandidateSkills />;

      case "qualifications":
        return <CandidateQualifications />;

      case "languages":
        return <CandidateLanguages />;

      default:
        return <Resumes />;
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#1A1817]">
          Candidate Information
        </h1>

        <p className="text-sm text-[#7D7B78] mt-1">
          Manage candidate resumes, experience, skills, qualifications and languages.
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-2xl p-2 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-3 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-[#281E1C] text-white shadow-md"
                    : "text-[#7D7B78] hover:bg-[#EAEAE8] hover:text-[#1A1817]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Component */}
      <div>
        {renderTab()}
      </div>

    </div>
  );
};

export default CandidateInformation;
