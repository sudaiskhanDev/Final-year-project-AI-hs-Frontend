
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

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

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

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

  const dashboardHref =
    DASHBOARD_ROUTES[user?.role?.toLowerCase()] || null;

  const clearAuthState = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");

    setUser(null);
    setDropdownOpen(false);
    setMobileOpen(false);
    setLogoutError("");
  };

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

      setLogoutError(error.message || "Unable to logout. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const userInitial =
    user?.full_name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const firstName =
    user?.full_name?.trim()?.split(" ")[0] || "User";

  const linkClass = (href) =>
    `relative text-[11px] font-bold tracking-[0.16em] transition-colors ${
      pathname === href
        ? "text-[#281E1C]"
        : "text-[#89837F] hover:text-[#281E1C]"
    }`;

  return (
    <header className="relative z-50 w-full px-4 pt-4 sm:px-6">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between rounded-full border border-white/80 bg-white/75 px-5 shadow-[0_8px_35px_rgba(40,30,28,0.06)] backdrop-blur-2xl sm:px-8"
      >
        {/* Brand and Navigation */}

        <div className="flex items-center gap-8 lg:gap-14">
          <Link
            href="/"
            className="group flex items-center gap-3 text-[#281E1C]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#281E1C] text-white shadow-md transition-transform group-hover:scale-105">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <rect x="3" y="7" width="18" height="13" rx="2.5" />
                <path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7" />
                <path d="M12 12v3" />
              </svg>
            </span>

            <span className="text-base font-black uppercase tracking-[0.12em]">
              Job<span className="text-[#8A7770]">Nest</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-8 lg:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className={linkClass(item.href)}>
                  {item.label}

                  {pathname === item.href && (
                    <span className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#281E1C]" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Desktop User Menu */}

        <div className="hidden items-center gap-4 md:flex">
          {!user ? (
            <>
              <button
                type="button"
                onClick={() => router.push("/Auth/Login")}
                className="rounded-full border border-[#E7E3E0] bg-white/70 px-6 py-3 text-[10px] font-bold tracking-[0.15em] text-[#281E1C] transition hover:bg-[#F2F0EE]"
              >
                LOGIN
              </button>

              <button
                type="button"
                onClick={() => router.push("/Auth/Register")}
                className="rounded-full bg-[#281E1C] px-6 py-3 text-[10px] font-bold tracking-[0.15em] text-white shadow-md transition hover:bg-[#493832]"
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
                className="flex items-center gap-3 rounded-full border border-[#EAE6E3] bg-white/70 p-1.5 pr-5 transition hover:bg-white"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#281E1C] text-sm font-bold text-white">
                  {userInitial}
                </span>

                <span className="text-left">
                  <span className="block text-xs font-bold text-[#281E1C]">
                    {firstName}
                  </span>

                  <span className="block text-[9px] font-semibold uppercase tracking-[0.13em] text-[#928984]">
                    {user.role || "candidate"}
                  </span>
                </span>

                <svg
                  className={`h-3.5 w-3.5 text-[#817873] transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-[22px] border border-white bg-[#F9F8F7]/95 py-2 shadow-[0_15px_45px_rgba(40,30,28,0.13)] backdrop-blur-2xl">
                  <div className="border-b border-[#EAE6E3] px-5 py-4">
                    <p className="truncate text-sm font-bold text-[#281E1C]">
                      {user.full_name}
                    </p>

                    <p className="mt-1 truncate text-xs text-[#928984]">
                      {user.email}
                    </p>
                  </div>

                  {dashboardHref && (
                    <Link
                      href={dashboardHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-5 py-3.5 text-[11px] font-bold tracking-wider text-[#493832] transition hover:bg-[#EEEAE7]"
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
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
                    <p className="px-5 py-2 text-xs text-red-600">
                      {logoutError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full px-5 py-3 text-left text-[11px] font-bold tracking-wider text-[#A34D43] transition hover:bg-[#F4EAE7] disabled:opacity-50"
                  >
                    {loggingOut ? "LOGGING OUT..." : "LOGOUT"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Toggle */}

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE6E3] bg-white/80 text-[#281E1C] transition hover:bg-[#F2F0EE] md:hidden"
        >
          {mobileOpen ? (
            <span className="text-2xl leading-none">&times;</span>
          ) : (
            <span className="flex flex-col gap-[5px]">
              <span className="h-[1.5px] w-5 rounded-full bg-current" />
              <span className="h-[1.5px] w-5 rounded-full bg-current" />
              <span className="h-[1.5px] w-5 rounded-full bg-current" />
            </span>
          )}
        </button>
      </nav>

      {/* Mobile Menu */}

      {mobileOpen && (
        <div className="mx-auto mt-3 max-w-[1400px] rounded-[26px] border border-white/80 bg-[#F9F8F7]/95 px-5 py-5 shadow-[0_15px_45px_rgba(40,30,28,0.10)] backdrop-blur-2xl md:hidden">
          <ul className="space-y-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-5 py-3.5 text-[11px] font-bold tracking-[0.15em] transition ${
                    pathname === item.href
                      ? "bg-[#EAE5E1] text-[#281E1C]"
                      : "text-[#817873] hover:bg-white"
                  }`}
                >
                  {item.label}

                  {pathname === item.href && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#281E1C]" />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-[#EAE6E3] pt-5">
            {!user ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    router.push("/Auth/Login");
                  }}
                  className="rounded-full border border-[#E7E3E0] bg-white px-4 py-3 text-[10px] font-bold tracking-wider text-[#281E1C]"
                >
                  LOGIN
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    router.push("/Auth/Register");
                  }}
                  className="rounded-full bg-[#281E1C] px-4 py-3 text-[10px] font-bold tracking-wider text-white"
                >
                  REGISTER
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-white/70 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#281E1C] font-bold text-white">
                    {userInitial}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#281E1C]">
                      {user.full_name}
                    </p>

                    <p className="truncate text-[10px] text-[#928984]">
                      {user.email}
                    </p>
                  </div>
                </div>

                {dashboardHref && (
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="mt-4 flex items-center gap-3 rounded-xl bg-[#EEEAE7] px-4 py-3 text-[11px] font-bold tracking-wider text-[#281E1C]"
                  >
                    DASHBOARD
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-3 w-full rounded-xl border border-[#EADAD6] px-4 py-3 text-left text-[11px] font-bold tracking-wider text-[#A34D43] transition hover:bg-[#F4EAE7] disabled:opacity-50"
                >
                  {loggingOut ? "LOGGING OUT..." : "LOGOUT"}
                </button>

                {logoutError && (
                  <p className="mt-2 text-xs text-red-600">
                    {logoutError}
                  </p>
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
