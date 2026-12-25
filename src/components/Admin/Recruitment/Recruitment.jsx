
"use client";

import React, { useState } from "react";
import Jobs from "./Jobs";
import Applications from "./Applications";

const Recruitment = () => {
  const [activeTab, setActiveTab] = useState("jobs");

  const tabs = [
    { id: "jobs", label: "Jobs" },
    { id: "applications", label: "Applications" },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#292929]">
          Recruitment Management
        </h1>
        <p className="mt-2 text-sm text-[#88837d]">
          Manage job postings and candidate applications.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#e8e6e2] pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
              activeTab === tab.id
                ? "bg-[#292929] text-white shadow-sm"
                : "bg-white text-[#77716a] hover:bg-[#f0efec]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "jobs" && <Jobs />}
        {activeTab === "applications" && <Applications />}
      </div>
    </div>
  );
};

export default Recruitment;
