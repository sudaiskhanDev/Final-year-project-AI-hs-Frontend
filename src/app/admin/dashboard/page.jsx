
"use client";

import React, { useState } from "react";

import Sidebar from "@/components/Admin/Sidebar";
import Users from "@/components/Admin/Users";
import HRProfiles from "@/components/Admin/HRProfiles";
import CandidateProfiles from "@/components/Admin/CandidateProfiles";
import CandidateInformation from "@/components/Admin/CandidateInformation/CandidateInformation";
import MasterData from "@/components/Admin/MasterData/MasterData";
import Recruitment from "@/components/Admin/Recruitment/Recruitment";

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");

  const renderSection = () => {
    switch (activeSection) {
      case "users":
        return <Users />;

      case "hr-profiles":
        return <HRProfiles />;

      case "candidate-profiles":
        return <CandidateProfiles />;

      case "candidate-information":
        return <CandidateInformation />;

      case "master-data":
        return <MasterData />;

      case "recruitment":
        return <Recruitment />;

      default:
        return (
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-gray-600">
              Welcome to the Admin Dashboard.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-100">
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />

      <main className="flex-1 p-6 overflow-x-auto">
        {renderSection()}
      </main>
    </div>
  );
}
