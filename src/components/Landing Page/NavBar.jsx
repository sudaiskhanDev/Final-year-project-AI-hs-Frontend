"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

// ============================================================
// NAVIGATION ITEMS
// ============================================================

const NAV_ITEMS = [
  { id: "home", label: "Home", href: "/" },
  { id: "jobs", label: "Jobs", href: "/jobs" },
  { id: "about", label: "About", href: "/about" },
];

// ============================================================
// ROLE-BASED DASHBOARD ROUTES
// ============================================================

const DASHBOARD_ROUTES = {
  admin: "/admin/dashboard",
  hr: "/hr/dashboard",
  candidate: "/candidate/dashboard",
};

const NavBar = () => {
  // ==========================================================
  // STATES
  // ==========================================================

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const [user, setUser] = useState(null);

  // ==========================================================
  // NEXT.JS ROUTER
  // ==========================================================

  const pathname = usePathname();
  const router = useRouter();

  const dropdownRef = useRef(null);

  // ==========================================================
  // SCROLL SHADOW STATE (nice UX detail)
  // ==========================================================

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ==========================================================
  // LOAD USER DATA
  // ==========================================================

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
    setLogoutError("");

    try {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("accessToken");

      if (storedUser && !storedToken) {
        localStorage.removeItem("user");
        setUser(null);
        return;
      }

      setUser(storedUser ? JSON.parse(storedUser) : null);
    } catch (error) {
      console.error("User data parsing failed:", error);
      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");
      setUser(null);
    }
  }, [pathname]);

  // ==========================================================
  // LISTEN FOR STORAGE CHANGES
  // ==========================================================

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === "user" || event.key === "accessToken") {
        try {
          const storedUser = localStorage.getItem("user");
          const storedToken = localStorage.getItem("accessToken");

          if (!storedUser || !storedToken) {
            setUser(null);
            return;
          }

          setUser(JSON.parse(storedUser));
        } catch {
          setUser(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // ==========================================================
  // CLOSE PROFILE DROPDOWN ON OUTSIDE CLICK
  // ==========================================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // ==========================================================
  // CLOSE MENUS USING ESCAPE KEY
  // ==========================================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setDropdownOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  // ==========================================================
  // USER INFORMATION
  // ==========================================================

  const dashboardHref =
    DASHBOARD_ROUTES[user?.role?.toLowerCase()] || null;

  const userInitial =
    user?.full_name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const firstName =
    user?.full_name?.trim()?.split(" ")[0] || "User";

  // ==========================================================
  // ACTIVE NAVIGATION LINK
  // ==========================================================

  const isActivePath = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // ==========================================================
  // CLOSE ALL MENUS
  // ==========================================================

  const closeMenus = () => {
    setMobileOpen(false);
    setDropdownOpen(false);
  };

  // ==========================================================
  // CLEAR AUTHENTICATION STATE
  // ==========================================================

  const clearAuthState = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");

    setUser(null);
    setDropdownOpen(false);
    setMobileOpen(false);
    setLogoutError("");
  };

  // ==========================================================
  // LOGOUT FUNCTION
  // ==========================================================

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    const accessToken = localStorage.getItem("accessToken");

    const headers = {
      "Content-Type": "application/json",
    };

    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/logout/`, {
        method: "POST",
        headers,
        credentials: "include",
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (response.status === 401) {
        clearAuthState();
        router.replace("/Auth/Login");
        router.refresh();
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Logout failed. Please try again.");
      }

      clearAuthState();
      router.replace("/Auth/Login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      if (error.name === "TypeError" && error.message.includes("fetch")) {
        clearAuthState();
        router.replace("/Auth/Login");
        router.refresh();
        return;
      }

      setLogoutError(
        error.message || "Unable to logout. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  // ==========================================================
  // REUSABLE USER PROFILE CONTENT
  // ==========================================================

  const ProfileInformation = ({ compact = false }) => (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={`
          flex shrink-0 items-center justify-center rounded-full
          bg-[#0D0D0D] font-semibold text-white
          ${compact ? "h-10 w-10 text-sm" : "h-9 w-9 text-xs"}
        `}
      >
        {userInitial}
      </span>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[#121212]">
          {user?.full_name || "User"}
        </p>
        <p className="mt-0.5 truncate text-xs text-[#6B7280]">
          {user?.email || ""}
        </p>
      </div>
    </div>
  );

  // ==========================================================
  // RENDER NAVBAR
  // ==========================================================

  return (
    <header
      className="
        sticky top-0 z-50 w-full
        bg-[#F7F4F1]/85 backdrop-blur-xl
        transition-shadow duration-200
      "
    >
      <div
        className={`
          mx-auto flex h-[68px] w-full max-w-[1280px] items-center justify-between
          gap-4 px-3 sm:h-[72px] sm:px-6 lg:px-8
          transition-all duration-200
          ${scrolled ? "border-b border-[#E5E7EB]/70" : "border-b border-transparent"}
        `}
      >

        {/* ==================================================
            LEFT: LOGO MARK + BRAND
        ================================================== */}

        <Link
          href="/"
          onClick={closeMenus}
          aria-label="JobNest Home"
          className="group flex shrink-0 items-center gap-2.5"
        >
          <span
            className="
              flex h-9 w-9 items-center justify-center rounded-2xl
              bg-[#0D0D0D] text-white shadow-sm
              transition-transform duration-200 group-hover:scale-105
              sm:h-10 sm:w-10
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4.5 w-4.5 sm:h-5 sm:w-5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19L12 5l8 14" />
              <path d="M8.5 15h7" />
            </svg>
          </span>

          <span className="text-[15px] font-bold tracking-tight text-[#121212] sm:text-base">
            Job<span className="font-medium text-[#6B7280]">Nest</span>
          </span>
        </Link>

        {/* ==================================================
            CENTER: NAVIGATION LINKS (Desktop)
        ================================================== */}

        <ul
          className="
            hidden items-center gap-1 rounded-full
            border border-[#E5E7EB] bg-white p-1
            shadow-[0_4px_16px_rgba(80,20,0,0.04)]
            lg:flex
          "
        >
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(item.href);

            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`
                    relative flex items-center gap-1.5 rounded-full
                    px-4 py-2 text-[13px] font-medium transition-all duration-200
                    ${
                      active
                        ? "bg-[#0D0D0D] text-white shadow-sm"
                        : "text-[#6B7280] hover:bg-[#F7F7F8] hover:text-[#121212]"
                    }
                  `}
                >
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                  )}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* ==================================================
            RIGHT: AUTH / PROFILE + NOTIFICATION
        ================================================== */}

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">

          {!user ? (
            <>
              {/* Login — light pill */}
              <button
                type="button"
                onClick={() => router.push("/Auth/Login")}
                className="
                  rounded-full border border-[#E5E7EB] bg-white
                  px-5 py-2.5 text-[13px] font-medium text-[#121212]
                  shadow-sm transition-all duration-200
                  hover:bg-[#F7F7F8] hover:-translate-y-0.5
                "
              >
                Login
              </button>

              {/* Register — dark charcoal pill CTA */}
              <button
                type="button"
                onClick={() => router.push("/Auth/Register")}
                className="
                  inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D]
                  px-5 py-2.5 text-[13px] font-semibold text-white
                  shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                  transition-all duration-200 hover:bg-[#222] hover:-translate-y-0.5
                "
              >
                Register <span aria-hidden="true">→</span>
              </button>
            </>
          ) : (
            /* LOGGED-IN USER PROFILE PILL */
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen((prev) => !prev);
                  setLogoutError("");
                }}
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                aria-label="Open profile menu"
                className="
                  flex items-center gap-2.5 rounded-full
                  border border-[#E5E7EB] bg-white py-1.5 pl-1.5 pr-3.5
                  shadow-sm transition-all duration-200
                  hover:border-[#D1D5DB] hover:bg-[#F7F7F8]
                "
              >
                {/* Avatar */}
                <span
                  className="
                    flex h-8 w-8 items-center justify-center rounded-full
                    bg-[#0D0D0D] text-[13px] font-bold text-white
                  "
                >
                  {userInitial}
                </span>

                {/* Name + Role */}
                <span className="text-left">
                  <span className="block max-w-[100px] truncate text-[13px] font-semibold leading-tight text-[#121212]">
                    {firstName}
                  </span>
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                    {user.role || "candidate"}
                  </span>
                </span>

                {/* Chevron */}
                <svg
                  className={`
                    h-4 w-4 text-[#9CA3AF] transition-transform duration-200
                    ${dropdownOpen ? "rotate-180" : ""}
                  `}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* ==============================================
                  PROFILE DROPDOWN (White card, 24px radius)
              ============================================== */}

              {dropdownOpen && (
                <div
                  className="
                    absolute right-0 top-full z-[60] mt-3 w-[280px]
                    overflow-hidden rounded-[24px] border border-[#E5E7EB]
                    bg-white py-2
                    shadow-[0_12px_32px_rgba(80,20,0,0.12)]
                  "
                >
                  {/* Profile Details */}
                  <div className="border-b border-[#F3F4F6] px-5 py-4">
                    <p className="truncate text-[15px] font-semibold text-[#121212]">
                      {user.full_name || "User"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#6B7280]">
                      {user.email}
                    </p>

                    <span
                      className="
                        mt-3 inline-flex items-center gap-1.5 rounded-full
                        bg-[#F7F7F8] px-2.5 py-1 text-[10px] font-semibold
                        uppercase tracking-wider text-[#121212]
                      "
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                      {user.role || "candidate"}
                    </span>
                  </div>

                  {/* Dashboard Link */}
                  {dashboardHref && (
                    <Link
                      href={dashboardHref}
                      onClick={closeMenus}
                      className="
                        flex items-center gap-3 px-5 py-3.5 text-[13px]
                        font-medium text-[#121212] transition-colors
                        hover:bg-[#F7F7F8]
                      "
                    >
                      <svg
                        className="h-4 w-4 text-[#6B7280]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <rect x="3" y="3" width="7" height="7" rx="1.5" />
                        <rect x="14" y="3" width="7" height="7" rx="1.5" />
                        <rect x="14" y="14" width="7" height="7" rx="1.5" />
                        <rect x="3" y="14" width="7" height="7" rx="1.5" />
                      </svg>
                      Go to Dashboard
                    </Link>
                  )}

                  {/* Logout Error */}
                  {logoutError && (
                    <p className="mx-4 my-2 rounded-xl bg-[#FEF2F2] p-3 text-xs leading-5 text-[#DC2626]">
                      {logoutError}
                    </p>
                  )}

                  {/* Logout Button */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="
                      flex w-full items-center gap-3 px-5 py-3 text-left
                      text-[13px] font-medium text-[#DC2626]
                      transition-colors hover:bg-[#FEF2F2]
                      disabled:cursor-not-allowed disabled:opacity-50
                    "
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Notification bell */}
          <button
            type="button"
            aria-label="Notifications"
            className="
              relative flex h-10 w-10 items-center justify-center
              rounded-full border border-[#E5E7EB] bg-white
              text-[#121212] shadow-sm transition-all duration-200
              hover:bg-[#F7F7F8] hover:-translate-y-0.5
            "
          >
            <svg
              className="h-4.5 w-4.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {/* Crimson dot indicator */}
            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#C83214]" />
          </button>
        </div>

        {/* ==================================================
            MOBILE MENU TOGGLE
        ================================================== */}

        <button
          type="button"
          onClick={() => {
            setMobileOpen((prev) => !prev);
            setLogoutError("");
          }}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="
            flex h-10 w-10 shrink-0 items-center justify-center rounded-full
            border border-[#E5E7EB] bg-white text-[#121212] shadow-sm
            transition hover:bg-[#F7F7F8] lg:hidden
          "
        >
          {mobileOpen ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      {/* ======================================================
          MOBILE / TABLET MENU (White card, 24px radius)
      ====================================================== */}

      {mobileOpen && (
        <div
          className="
            mx-3 mt-2 rounded-[24px] border border-[#E5E7EB] bg-white
            px-4 py-5 shadow-[0_12px_32px_rgba(80,20,0,0.10)]
            sm:mx-6 sm:px-6 sm:py-6 lg:hidden
          "
        >
          {/* Mobile Nav Links */}
          <div>
            <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
              Navigation
            </p>

            <ul className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const active = isActivePath(item.href);

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={closeMenus}
                      className={`
                        flex items-center justify-between rounded-full px-5 py-3
                        text-[13px] font-medium transition-all duration-200
                        ${
                          active
                            ? "bg-[#0D0D0D] text-white"
                            : "text-[#6B7280] hover:bg-[#F7F7F8] hover:text-[#121212]"
                        }
                      `}
                    >
                      <span className="flex items-center gap-2">
                        {active && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                        )}
                        {item.label}
                      </span>
                      {active && (
                        <span className="text-[11px] text-white/60">●</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Mobile Auth Section */}
          <div className="mt-5 border-t border-[#F3F4F6] pt-5">
            {!user ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    router.push("/Auth/Login");
                  }}
                  className="
                    rounded-full border border-[#E5E7EB] bg-[#F7F7F8]
                    px-5 py-3 text-[13px] font-medium text-[#121212]
                    transition hover:bg-[#EFEFEF]
                  "
                >
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    router.push("/Auth/Register");
                  }}
                  className="
                    inline-flex items-center justify-center gap-1.5
                    rounded-full bg-[#0D0D0D] px-5 py-3 text-[13px]
                    font-semibold text-white transition hover:bg-[#222222]
                  "
                >
                  Register <span aria-hidden="true">→</span>
                </button>
              </div>
            ) : (
              <div className="rounded-[20px] bg-[#F7F7F8] p-4">
                <ProfileInformation compact />

                <div className="mt-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#121212]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
                    {user.role || "candidate"}
                  </span>
                </div>

                {dashboardHref && (
                  <Link
                    href={dashboardHref}
                    onClick={closeMenus}
                    className="
                      mt-4 flex items-center justify-center gap-2.5
                      rounded-full bg-[#0D0D0D] px-5 py-3 text-[13px]
                      font-semibold text-white transition hover:bg-[#222222]
                    "
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="3" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="14" width="7" height="7" rx="1.5" />
                      <rect x="3" y="14" width="7" height="7" rx="1.5" />
                    </svg>
                    Go to Dashboard
                  </Link>
                )}

                {logoutError && (
                  <p className="mt-3 rounded-2xl bg-[#FEF2F2] p-3 text-xs leading-5 text-[#DC2626]">
                    {logoutError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="
                    mt-3 w-full rounded-full border border-[#FEE2E2]
                    bg-white px-5 py-3 text-[13px] font-medium text-[#DC2626]
                    transition hover:bg-[#FEF2F2]
                    disabled:cursor-not-allowed disabled:opacity-50
                  "
                >
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default NavBar;