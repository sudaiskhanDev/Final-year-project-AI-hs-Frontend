
"use client";

import React, { useState } from "react";

import Jobs from "./Jobs";
import JobSkills from "./JobSkills";
import JobQualifications from "./JobQualifications";
import Applications from "./Applications";

const Recruitment = () => {
  const [activeTab, setActiveTab] = useState("jobs");

  const tabs = [
    { id: "jobs", label: "Jobs" },
    { id: "job-skills", label: "Job Skills" },
    { id: "job-qualifications", label: "Job Qualifications" },
    { id: "applications", label: "Applications" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "jobs":
        return <Jobs />;

      case "job-skills":
        return <JobSkills />;

      case "job-qualifications":
        return <JobQualifications />;

      case "applications":
        return <Applications />;

      default:
        return <Jobs />;
    }
  };

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-semibold text-[#1A1817]">
          Recruitment Management
        </h1>

        <p className="text-sm text-[#7D7B78] mt-1">
          Manage jobs, requirements and applications.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 bg-white/70 backdrop-blur-xl border border-white rounded-2xl p-2 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 rounded-full text-sm font-medium transition ${
              activeTab === tab.id
                ? "bg-[#281E1C] text-white shadow-md"
                : "text-[#7D7B78] hover:bg-[#EAEAE8] hover:text-[#1A1817]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {renderContent()}

    </div>
  );
};

export default Recruitment;
