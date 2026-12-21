
"use client";

import React, { useEffect, useState } from "react";

// ============================================================
// 1. API CONFIGURATION
// ============================================================

// Backend API base URL.
// Environment variable available na ho to localhost use hoga.
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export default function Dashboard() {

  // ============================================================
  // 2. STATES
  // ============================================================

  // Dashboard statistics.
  // Har API se milne wale records ki total length yahan store hogi.
  const [stats, setStats] = useState({
    users: 0,
    hrProfiles: 0,
    candidateProfiles: 0,
    jobs: 0,
    applications: 0,
  });

  // Latest 5 jobs store karne ke liye.
  const [recentJobs, setRecentJobs] = useState([]);

  // Latest 5 applications store karne ke liye.
  const [recentApplications, setRecentApplications] = useState([]);

  // Dashboard data load hone tak loading state true rahegi.
  const [loading, setLoading] = useState(true);


  // ============================================================
  // 3. GET ACCESS TOKEN
  // ============================================================

  // User login ke waqt access token localStorage mein save hota hai.
  // API requests mein isi token ko Bearer authorization ke liye use karenge.
  const getToken = () =>
    typeof window !== "undefined"
      ? localStorage.getItem("accessToken")
      : null;


  // ============================================================
  // 4. COMMON API FETCH FUNCTION
  // ============================================================

  // Ye reusable function kisi bhi API endpoint se data fetch karega.
  // Isse har endpoint ke liye alag fetch logic likhne ki zaroorat nahi.
  const fetchData = async (url) => {

    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: "GET",

      // HttpOnly refresh cookie ke liye.
      credentials: "include",

      // JWT access token authentication.
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    // Backend JSON response read karna.
    const result = await response.json();

    // Agar API request unsuccessful ho to error throw hoga.
    if (!response.ok || result.success === false) {
      throw new Error(
        result.message || "Unable to fetch dashboard data."
      );
    }

    // Backend response wrapper:
    // { success: true, message: "...", data: [...] }
    //
    // Direct array response bhi support kiya gaya hai.
    if (Array.isArray(result.data)) {
      return result.data;
    }

    if (Array.isArray(result)) {
      return result;
    }

    // Unexpected response format par empty array.
    return [];
  };


  // ============================================================
  // 5. FORMAT DATE
  // ============================================================

  // Date ko readable format mein display karne ke liye.
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString();
  };


  // ============================================================
  // 6. LOAD ALL DASHBOARD DATA
  // ============================================================

  useEffect(() => {

    const loadDashboard = async () => {

      try {

        // Dashboard loading start.
        setLoading(true);

        // ----------------------------------------------------
        // Fetch all five APIs simultaneously.
        // Promise.all tamam requests complete hone ka wait karega.
        // ----------------------------------------------------

        const [
          users,
          hrProfiles,
          candidateProfiles,
          jobs,
          applications,
        ] = await Promise.all([

          // Total registered users.
          fetchData("/api/users/"),

          // Total HR profiles.
          fetchData("/api/hr-profiles/"),

          // Total candidate profiles.
          fetchData("/api/candidate-profiles/"),

          // Total recruitment jobs.
          fetchData("/api/jobs/"),

          // Total job applications.
          fetchData("/api/applications/"),

        ]);


        // ====================================================
        // 7. UPDATE STATISTICS
        // ====================================================

        // Har API se receive hone wale records count karna.
        setStats({
          users: users.length,
          hrProfiles: hrProfiles.length,
          candidateProfiles: candidateProfiles.length,
          jobs: jobs.length,
          applications: applications.length,
        });


        // ====================================================
        // 8. GET RECENT JOBS
        // ====================================================

        // Jobs ko created_at ke mutabiq latest-first sort karna.
        // Phir sirf latest 5 jobs display karni hain.

        const sortedJobs = [...jobs].sort((a, b) => {
          return (
            new Date(b.created_at || 0) -
            new Date(a.created_at || 0)
          );
        });

        setRecentJobs(sortedJobs.slice(0, 5));


        // ====================================================
        // 9. GET RECENT APPLICATIONS
        // ====================================================

        // Applications ko applied_at ke mutabiq latest-first
        // order mein sort karna.
        // Sirf latest 5 applications display hongi.

        const sortedApplications = [...applications].sort((a, b) => {
          return (
            new Date(b.applied_at || 0) -
            new Date(a.applied_at || 0)
          );
        });

        setRecentApplications(sortedApplications.slice(0, 5));

      } catch (error) {

        // Agar kisi API ki request fail hoti hai to error show hoga.
        console.error("Dashboard API Error:", error);

        alert(error.message);

      } finally {

        // API requests complete hone ke baad loading stop.
        setLoading(false);
      }
    };


    // Dashboard load karna.
    loadDashboard();

  }, []);


  // ============================================================
  // 10. DASHBOARD STATISTICS CARDS
  // ============================================================

  // Cards mein API se receive ki gayi statistics display hongi.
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


  // ============================================================
  // 11. DASHBOARD UI
  // ============================================================

  return (

    <div className="space-y-7">

      {/* ======================================================
          DASHBOARD HEADER
      ====================================================== */}

      <div>
        <h1 className="text-2xl font-semibold text-[#1A1817]">
          Admin Dashboard
        </h1>

        <p className="text-sm text-[#7D7B78] mt-1">
          Overview of your JobNest recruitment system.
        </p>
      </div>


      {/* ======================================================
          LOADING STATE
      ====================================================== */}

      {loading ? (

        <div className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-12 text-center">
          <p className="text-sm text-[#7D7B78]">
            Loading dashboard...
          </p>
        </div>

      ) : (

        <>

          {/* ==================================================
              12. STATISTICS CARDS
          ================================================== */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

            {cards.map((card) => (

              <div
                key={card.title}
                className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm"
              >

                {/* Card title and icon */}
                <div className="flex items-center justify-between">

                  <p className="text-sm text-[#7D7B78]">
                    {card.title}
                  </p>

                  <span className="text-2xl text-[#281E1C]">
                    {card.icon}
                  </span>

                </div>

                {/* Total count */}
                <h2 className="text-3xl font-semibold text-[#281E1C] mt-4">
                  {card.value}
                </h2>

              </div>

            ))}

          </div>


          {/* ==================================================
              13. RECENT DATA SECTIONS
          ================================================== */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">


            {/* ================================================
                RECENT JOBS
            ================================================ */}

            <div className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm">

              <div className="flex items-center justify-between mb-5">

                <h2 className="text-lg font-semibold text-[#281E1C]">
                  Recent Jobs
                </h2>

                <span className="text-xs text-[#7D7B78]">
                  Latest 5
                </span>

              </div>


              {/* Empty state */}
              {recentJobs.length === 0 ? (

                <p className="text-sm text-[#7D7B78]">
                  No jobs found.
                </p>

              ) : (

                <div className="space-y-4">

                  {recentJobs.map((job) => (

                    <div
                      key={job.job_id}
                      className="flex justify-between gap-4 border-b border-[#EAEAE8] pb-3 last:border-b-0"
                    >

                      {/* Job information */}
                      <div className="min-w-0">

                        <p className="font-medium text-[#1A1817] truncate">
                          {job.job_title || "Untitled Job"}
                        </p>

                        <p className="text-xs text-[#7D7B78] mt-1">
                          {job.hr_name || "HR"}
                        </p>

                      </div>

                      {/* Job deadline */}
                      <p className="text-xs text-[#7D7B78] whitespace-nowrap">
                        {formatDate(job.due_date)}
                      </p>

                    </div>

                  ))}

                </div>

              )}

            </div>


            {/* ================================================
                RECENT APPLICATIONS
            ================================================ */}

            <div className="bg-white/75 backdrop-blur-xl border border-white rounded-[24px] p-6 shadow-sm">

              <div className="flex items-center justify-between mb-5">

                <h2 className="text-lg font-semibold text-[#281E1C]">
                  Recent Applications
                </h2>

                <span className="text-xs text-[#7D7B78]">
                  Latest 5
                </span>

              </div>


              {/* Empty state */}
              {recentApplications.length === 0 ? (

                <p className="text-sm text-[#7D7B78]">
                  No applications found.
                </p>

              ) : (

                <div className="space-y-4">

                  {recentApplications.map((application) => (

                    <div
                      key={application.application_id}
                      className="flex justify-between gap-4 border-b border-[#EAEAE8] pb-3 last:border-b-0"
                    >

                      {/* Candidate and job information */}
                      <div className="min-w-0">

                        <p className="font-medium text-[#1A1817] truncate">
                          {application.candidate_name || "Candidate"}
                        </p>

                        <p className="text-xs text-[#7D7B78] mt-1">
                          {application.job_title || "Job"}
                        </p>

                      </div>

                      {/* Application status */}
                      <span className="text-xs capitalize text-[#7D7B78] whitespace-nowrap">
                        {application.application_status || "-"}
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
