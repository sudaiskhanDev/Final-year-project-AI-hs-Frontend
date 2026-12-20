
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export default function Dashboard() {
  const [stats, setStats] = useState({
    users: 0,
    hrProfiles: 0,
    candidateProfiles: 0,
    jobs: 0,
    applications: 0,
  });

  const [recentJobs, setRecentJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const getToken = () =>
    typeof window !== "undefined"
      ? localStorage.getItem("accessToken")
      : null;

  const fetchData = async (url) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      credentials: "include",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || "Unable to fetch dashboard data.");
    }

    return Array.isArray(result.data) ? result.data : [];
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);

        const [
          users,
          hrProfiles,
          candidateProfiles,
          jobs,
          applications,
        ] = await Promise.all([
          fetchData("/api/users/"),
          fetchData("/api/hr-profiles/"),
          fetchData("/api/candidate-profiles/"),
          fetchData("/api/jobs/"),
          fetchData("/api/applications/"),
        ]);

        setStats({
          users: users.length,
          hrProfiles: hrProfiles.length,
          candidateProfiles: candidateProfiles.length,
          jobs: jobs.length,
          applications: applications.length,
        });

        setRecentJobs(
          [...jobs].sort(
            (a, b) =>
              new Date(b.created_at || 0) -
              new Date(a.created_at || 0)
          ).slice(0, 5)
        );

        setRecentApplications(
          [...applications].sort(
            (a, b) =>
              new Date(b.applied_at || 0) -
              new Date(a.applied_at || 0)
          ).slice(0, 5)
        );
      } catch (error) {
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Users",
      value: stats.users,
      icon: "♙",
    },
    {
      title: "HR Profiles",
      value: stats.hrProfiles,
      icon: "▤",
    },
    {
      title: "Candidate Profiles",
      value: stats.candidateProfiles,
      icon: "♧",
    },
    {
      title: "Total Jobs",
      value: stats.jobs,
      icon: "▣",
    },
    {
      title: "Applications",
      value: stats.applications,
      icon: "▦",
    },
  ];

  return (
    <div className="space-y-7">

      <div>
        <h1 className="text-2xl font-semibold text-[#1A1817]">
          Admin Dashboard
        </h1>
        <p className="text-sm text-[#7D7B78] mt-1">
          Overview of your JobNest recruitment system.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#7D7B78]">
          Loading dashboard...
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {cards.map((card) => (
              <div
                key={card.title}
                className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#7D7B78]">
                    {card.title}
                  </p>

                  <span className="text-2xl text-[#281E1C]">
                    {card.icon}
                  </span>
                </div>

                <h2 className="text-3xl font-semibold text-[#281E1C] mt-4">
                  {card.value}
                </h2>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

            <div className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#281E1C] mb-5">
                Recent Jobs
              </h2>

              {recentJobs.length === 0 ? (
                <p className="text-sm text-[#7D7B78]">
                  No jobs found.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentJobs.map((job) => (
                    <div
                      key={job.job_id}
                      className="flex justify-between gap-4 border-b border-[#EAEAE8] pb-3"
                    >
                      <div>
                        <p className="font-medium text-[#1A1817]">
                          {job.job_title}
                        </p>
                        <p className="text-xs text-[#7D7B78] mt-1">
                          {job.hr_name || "HR"}
                        </p>
                      </div>

                      <p className="text-xs text-[#7D7B78] whitespace-nowrap">
                        {job.due_date}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#281E1C] mb-5">
                Recent Applications
              </h2>

              {recentApplications.length === 0 ? (
                <p className="text-sm text-[#7D7B78]">
                  No applications found.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentApplications.map((application) => (
                    <div
                      key={application.application_id}
                      className="flex justify-between gap-4 border-b border-[#EAEAE8] pb-3"
                    >
                      <div>
                        <p className="font-medium text-[#1A1817]">
                          {application.candidate_name}
                        </p>
                        <p className="text-xs text-[#7D7B78] mt-1">
                          {application.job_title}
                        </p>
                      </div>

                      <span className="text-xs capitalize text-[#7D7B78]">
                        {application.application_status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </>
      )}
    </div>
  );
}
