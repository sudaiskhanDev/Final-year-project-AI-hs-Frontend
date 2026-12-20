
"use client";

import React, { useState } from "react";

import Sidebar from "@/components/Admin/Sidebar";
import NavBar from "@/components/Landing Page/NavBar";
import Dashboard from "@/components/Admin/Dashboard";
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
      case "dashboard":
        return <Dashboard />;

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
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#EAEAE8]">

      <NavBar />

      <div className="flex min-h-screen">
        <Sidebar
          activeSection={activeSection}
          setActiveSection={setActiveSection}
        />

        <main className="flex-1 p-6 overflow-x-auto">
          {renderSection()}
        </main>
      </div>

    </div>
  );
}
