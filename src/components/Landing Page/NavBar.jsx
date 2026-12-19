"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const NAV_ITEMS = [
  { id: "home", label: "HOME", href: "/" },
  { id: "jobs", label: "JOBS", href: "/jobs" },
  { id: "about", label: "ABOUT", href: "/about" },
];

const DASHBOARD_ROUTES = {
  admin: "/admin/dashboard",
  hr: "/hr/dashboard",
  candidate: "/candidate/dashboard",
};

const NavBar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [user, setUser] = useState(null);

  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef(null);

  // ============================================================
  // LOAD USER FROM LOCALSTORAGE
  // ============================================================

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
    setLogoutError("");

    try {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("accessToken");

      // Agar user hai lekin token nahi — session invalid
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

  // ============================================================
  // CROSS-TAB SYNC — agar dusre tab mein logout/login ho
  // ============================================================

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === "user" || event.key === "accessToken") {
        try {
          const storedUser = localStorage.getItem("user");
          setUser(storedUser ? JSON.parse(storedUser) : null);
        } catch {
          setUser(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // ============================================================
  // CLOSE DROPDOWN ON OUTSIDE CLICK
  // ============================================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // ============================================================
  // DASHBOARD ROUTE
  // ============================================================

  const dashboardHref =
    DASHBOARD_ROUTES[user?.role?.toLowerCase()] || null;

  // ============================================================
  // CLEAR AUTH STATE
  // ============================================================

  const clearAuthState = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");

    setUser(null);
    setDropdownOpen(false);
    setMobileOpen(false);
    setLogoutError("");
  };

  // ============================================================
  // LOGOUT
  // ============================================================

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    // Access token header mein bhejo
    const accessToken = localStorage.getItem("accessToken");

    const headers = { "Content-Type": "application/json" };
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/logout/`, {
        method: "POST",
        headers,
        credentials: "include", // refresh_token cookie
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      // 401 = token invalid/expired — frontend clear karo anyway
      if (response.status === 401) {
        clearAuthState();
        router.replace("/Auth/Login");
        router.refresh();
        return;
      }

      // Backend error (5xx etc.)
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Logout failed. Please try again.");
      }

      // Success — clear + redirect
      clearAuthState();
      router.replace("/Auth/Login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      // Network error — frontend clear kar do, warna user stuck ho jayega
      if (error.name === "TypeError" && error.message.includes("fetch")) {
        clearAuthState();
        router.replace("/Auth/Login");
        router.refresh();
        return;
      }

      setLogoutError(error.message || "Unable to logout. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  // ============================================================
  // USER DISPLAY
  // ============================================================

  const userInitial =
    user?.full_name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const firstName =
    user?.full_name?.trim()?.split(" ")[0] || "User";

  return (
    <header className="absolute top-0 z-50 w-full px-4 py-6 sm:px-6">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-[1400px] items-center justify-between rounded-full border border-white/50 bg-white/70 px-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl"
      >
        {/* Left: Brand and Navigation Links */}
        <div className="flex items-center gap-10 md:gap-14">
          <Link
            href="/"
            className="group flex items-center gap-3 text-neutral-900 focus:outline-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg transition-transform group-hover:scale-105">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <rect x="3" y="7" width="18" height="13" rx="2.5" />
                <path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7" />
                <path d="M12 12v3" />
              </svg>
            </span>

            <span className="text-base font-black uppercase tracking-widest text-neutral-900">
              Job<span className="text-blue-600">Nest</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-2 text-xs font-bold tracking-[0.15em] transition-colors ${
                      isActive
                        ? "text-blue-600"
                        : "text-neutral-500 hover:text-neutral-900"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: Auth / User Menu */}
        <div className="hidden items-center gap-4 md:flex">
          {!user ? (
            <>
              <button
                type="button"
                onClick={() => router.push("/Auth/Login")}
                className="cursor-pointer rounded-full border border-neutral-200 bg-white/60 px-6 py-2.5 text-xs font-bold tracking-wider text-neutral-800 transition hover:border-neutral-300 hover:bg-white"
              >
                LOGIN
              </button>

              <button
                type="button"
                onClick={() => router.push("/Auth/Register")}
                className="cursor-pointer rounded-full bg-neutral-900 px-6 py-2.5 text-xs font-bold tracking-wider text-white shadow-lg transition hover:bg-blue-600 hover:shadow-blue-600/30"
              >
                REGISTER
              </button>
            </>
          ) : (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-label="Open profile menu"
                className="flex cursor-pointer items-center gap-3 rounded-full border border-neutral-200 bg-white/60 p-1.5 pr-5 transition hover:bg-white"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                  {userInitial}
                </span>

                <span className="hidden text-left lg:block">
                  <span className="block text-xs font-bold leading-tight text-neutral-900">
                    {firstName}
                  </span>
                  <span className="block text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                    {user.role || "candidate"}
                  </span>
                </span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-neutral-100 bg-white py-2 shadow-xl">
                  <div className="border-b border-neutral-100 px-4 py-3">
                    <p className="truncate text-sm font-bold text-neutral-900">
                      {user.full_name}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {user.email}
                    </p>
                  </div>

                  {dashboardHref && (
                    <Link
                      href={dashboardHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-neutral-700 transition hover:bg-blue-50 hover:text-blue-600"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="14" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                      </svg>
                      DASHBOARD
                    </Link>
                  )}

                  {logoutError && (
                    <p className="px-4 py-2 text-xs text-red-600">
                      {logoutError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full cursor-pointer px-4 py-2.5 text-left text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loggingOut ? "LOGGING OUT..." : "LOGOUT"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white/50 text-neutral-900 transition hover:bg-white md:hidden"
        >
          {mobileOpen ? (
            <span className="text-xl font-medium leading-none">&times;</span>
          ) : (
            <span className="flex flex-col gap-1.5">
              <span className="block h-[2px] w-5 bg-neutral-900" />
              <span className="block h-[2px] w-5 bg-neutral-900" />
              <span className="block h-[2px] w-5 bg-neutral-900" />
            </span>
          )}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-3 max-w-[1400px] rounded-[2rem] border border-white/50 bg-white/80 px-5 py-5 shadow-2xl backdrop-blur-2xl md:hidden">
          <ul className="flex flex-col space-y-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-2xl px-5 py-3.5 text-xs font-bold tracking-[0.15em] transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-neutral-600 hover:bg-white/60 hover:text-neutral-900"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 border-t border-neutral-200/60 pt-5">
            {!user ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    router.push("/Auth/Login");
                  }}
                  className="rounded-full border border-neutral-300 bg-white/60 px-4 py-3 text-xs font-bold tracking-wider text-neutral-900 transition hover:bg-white"
                >
                  LOGIN
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    router.push("/Auth/Register");
                  }}
                  className="rounded-full bg-neutral-900 px-4 py-3 text-xs font-bold tracking-wider text-white shadow-md transition hover:bg-blue-600"
                >
                  REGISTER
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-white/50 px-3 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                    {userInitial}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-neutral-900">
                      {user.full_name}
                    </p>
                    <p className="truncate text-[10px] text-neutral-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                {dashboardHref && (
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="mt-4 flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-xs font-bold text-blue-600 transition hover:bg-blue-100"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="14" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                    </svg>
                    DASHBOARD
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-3 w-full cursor-pointer rounded-xl border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loggingOut ? "LOGGING OUT..." : "LOGOUT"}
                </button>

                {logoutError && (
                  <p className="mt-2 text-xs text-red-600">{logoutError}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default NavBar;