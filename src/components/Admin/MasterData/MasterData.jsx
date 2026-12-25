
"use client";

import React, { useState } from "react";

import Skills from "./Skills";
import Qualifications from "./Qualifications";
import Languages from "./Languages";
import JobCategories from "./JobCategories";
import JobSubcategories from "./JobSubcategories";

const MasterData = () => {
  const [activeTab, setActiveTab] = useState("skills");

  const tabs = [
    { id: "skills", label: "Skills" },
    { id: "qualifications", label: "Qualifications" },
    { id: "languages", label: "Languages" },
    { id: "job-categories", label: "Job Categories" },
    { id: "job-subcategories", label: "Job Subcategories" },
  ];

  const renderSection = () => {
    switch (activeTab) {
      case "skills":
        return <Skills />;

      case "qualifications":
        return <Qualifications />;

      case "languages":
        return <Languages />;

      case "job-categories":
        return <JobCategories />;

      case "job-subcategories":
        return <JobSubcategories />;

      default:
        return <Skills />;
    }
  };

  return (
    <div className="space-y-6">

      {/* Tabs */}
      <div className="flex flex-wrap gap-3 border-b border-gray-200 pb-4">

        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-6 py-3 text-sm font-medium transition ${
              activeTab === tab.id
                ? "bg-[#281E1C] text-white"
                : "bg-white/70 text-[#7D7B78] hover:bg-white"
            }`}
          >
            {tab.label}
          </button>
        ))}

      </div>

      {/* Selected Section */}
      {renderSection()}

    </div>
  );
};

export default MasterData;
