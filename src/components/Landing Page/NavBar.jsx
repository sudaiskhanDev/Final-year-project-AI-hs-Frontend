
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
  { id: "home", label: "HOME", href: "/" },
  { id: "jobs", label: "JOBS", href: "/jobs" },
  { id: "about", label: "ABOUT", href: "/about" },
];

// ============================================================
// ROLE-BASED DASHBOARD ROUTES
// ============================================================

const DASHBOARD_ROUTES = {
  admin: "/admin/dashboard",
  hr: "/hr/dashboard",
  candidate: "/candidate/dashboard",
};

// ============================================================
// NAVBAR COMPONENT
// ============================================================

const NavBar = () => {

  // ==========================================================
  // STATES
  // ==========================================================

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const [user, setUser] = useState(null);

  // ==========================================================
  // NEXT.JS ROUTER
  // ==========================================================

  const pathname = usePathname();
  const router = useRouter();

  // Reference for desktop profile dropdown.
  const dropdownRef = useRef(null);


  // ==========================================================
  // LOAD USER DATA
  // ==========================================================

  useEffect(() => {

    // Close menus when route changes.
    setMobileOpen(false);
    setDropdownOpen(false);
    setLogoutError("");

    try {

      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("accessToken");

      // If user exists but access token is missing,
      // clear the stored authentication data.
      if (storedUser && !storedToken) {

        localStorage.removeItem("user");

        setUser(null);

        return;
      }

      // Read saved user information.
      setUser(
        storedUser ? JSON.parse(storedUser) : null
      );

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

    // Detect login/logout changes made in another browser tab.
    const handleStorageChange = (event) => {

      if (
        event.key === "user" ||
        event.key === "accessToken"
      ) {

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

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };

  }, []);


  // ==========================================================
  // CLOSE PROFILE DROPDOWN ON OUTSIDE CLICK
  // ==========================================================

  useEffect(() => {

    const handleOutsideClick = (event) => {

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };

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

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };

  }, []);


  // ==========================================================
  // USER INFORMATION
  // ==========================================================

  // Determine the dashboard based on the logged-in role.
  const dashboardHref =
    DASHBOARD_ROUTES[user?.role?.toLowerCase()] || null;

  // Get user's initials.
  const userInitial =
    user?.full_name?.trim()?.charAt(0)?.toUpperCase() || "U";

  // Get user's first name.
  const firstName =
    user?.full_name?.trim()?.split(" ")[0] || "User";


  // ==========================================================
  // ACTIVE NAVIGATION LINK
  // ==========================================================

  const isActivePath = (href) => {

    if (href === "/") {
      return pathname === "/";
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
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

      // Send logout request to Django backend.
      const response = await fetch(
        `${API_BASE_URL}/api/auth/logout/`,
        {
          method: "POST",
          headers,
          credentials: "include",
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }


      // Session has already expired.
      if (response.status === 401) {

        clearAuthState();

        router.replace("/Auth/Login");
        router.refresh();

        return;
      }


      // Handle unsuccessful logout.
      if (!response.ok || !data.success) {

        throw new Error(
          data.message || "Logout failed. Please try again."
        );
      }


      // Logout successful.
      clearAuthState();

      router.replace("/Auth/Login");
      router.refresh();

    } catch (error) {

      console.error("Logout error:", error);

      // Handle backend/network connection failure.
      if (
        error.name === "TypeError" &&
        error.message.includes("fetch")
      ) {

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
  // REUSABLE NAVIGATION LINK CLASS
  // ==========================================================

  const desktopLinkClass = (href) => {

    const active = isActivePath(href);

    return `
      relative
      whitespace-nowrap
      text-[11px]
      font-bold
      tracking-[0.16em]
      transition-all
      duration-200
      ${
        active
          ? "text-[#281E1C]"
          : "text-[#89837F] hover:text-[#281E1C]"
      }
    `;
  };


  // ==========================================================
  // REUSABLE USER PROFILE CONTENT
  // ==========================================================

  const ProfileInformation = ({ compact = false }) => {

    return (
      <div className="flex min-w-0 items-center gap-3">

        <span
          className={`
            flex
            shrink-0
            items-center
            justify-center
            rounded-full
            bg-[#281E1C]
            font-bold
            text-white
            ${
              compact
                ? "h-10 w-10 text-sm"
                : "h-9 w-9 text-sm"
            }
          `}
        >
          {userInitial}
        </span>

        <div className="min-w-0">

          <p
            className={`
              truncate
              font-bold
              text-[#281E1C]
              ${
                compact
                  ? "text-xs"
                  : "text-xs"
              }
            `}
          >
            {user?.full_name || "User"}
          </p>

          <p className="mt-1 truncate text-[10px] text-[#928984]">
            {user?.email || ""}
          </p>

        </div>

      </div>
    );
  };


  // ==========================================================
  // RENDER NAVBAR
  // ==========================================================

  return (

    <header className="relative z-50 w-full px-3 pt-3 sm:px-5 sm:pt-4 lg:px-8">

      {/* ======================================================
          MAIN NAVIGATION CONTAINER
      ====================================================== */}

      <nav
        aria-label="Main navigation"
        className="
          mx-auto
          flex
          h-[68px]
          max-w-[1440px]
          items-center
          justify-between
          rounded-[24px]
          border
          border-white/80
          bg-white/80
          px-4
          shadow-[0_8px_35px_rgba(40,30,28,0.06)]
          backdrop-blur-2xl
          sm:h-[76px]
          sm:rounded-full
          sm:px-7
          lg:px-9
        "
      >

        {/* ==================================================
            LEFT SECTION: LOGO + DESKTOP NAVIGATION
        ================================================== */}

        <div className="flex min-w-0 items-center gap-5 sm:gap-8 lg:gap-14">

          {/* BRAND LOGO */}

          <Link
            href="/"
            onClick={closeMenus}
            aria-label="JobNest Home"
            className="group flex shrink-0 items-center gap-2.5 text-[#281E1C] sm:gap-3"
          >

            {/* LOGO ICON */}

            <span className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-[13px]
              bg-[#281E1C]
              text-white
              shadow-md
              transition-transform
              duration-300
              group-hover:scale-105
              sm:h-10
              sm:w-10
              sm:rounded-2xl
            ">

              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5 sm:h-5 sm:w-5"
              >
                <rect
                  x="3"
                  y="7"
                  width="18"
                  height="13"
                  rx="2.5"
                />

                <path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7" />

                <path d="M12 12v3" />
              </svg>

            </span>


            {/* BRAND NAME */}

            <span className="
              text-sm
              font-black
              uppercase
              tracking-[0.10em]
              sm:text-base
              sm:tracking-[0.12em]
            ">
              Job<span className="text-[#8A7770]">Nest</span>
            </span>

          </Link>


          {/* DESKTOP NAVIGATION LINKS */}

          <ul className="hidden items-center gap-7 lg:flex xl:gap-10">

            {NAV_ITEMS.map((item) => {

              const active = isActivePath(item.href);

              return (

                <li key={item.id}>

                  <Link
                    href={item.href}
                    className={desktopLinkClass(item.href)}
                  >

                    {item.label}

                    {active && (
                      <span className="
                        absolute
                        -bottom-2
                        left-1/2
                        h-1
                        w-1
                        -translate-x-1/2
                        rounded-full
                        bg-[#281E1C]
                      " />
                    )}

                  </Link>

                </li>

              );

            })}

          </ul>

        </div>


        {/* ==================================================
            RIGHT SECTION: DESKTOP AUTHENTICATION
        ================================================== */}

        <div className="hidden shrink-0 items-center gap-4 lg:flex">

          {/* USER NOT LOGGED IN */}

          {!user ? (

            <>

              {/* LOGIN BUTTON */}

              <button
                type="button"
                onClick={() => router.push("/Auth/Login")}
                className="
                  rounded-full
                  border
                  border-[#E7E3E0]
                  bg-white/70
                  px-6
                  py-3
                  text-[10px]
                  font-bold
                  tracking-[0.15em]
                  text-[#281E1C]
                  transition
                  duration-200
                  hover:bg-[#F2F0EE]
                "
              >
                LOGIN
              </button>


              {/* REGISTER BUTTON */}

              <button
                type="button"
                onClick={() => router.push("/Auth/Register")}
                className="
                  rounded-full
                  bg-[#281E1C]
                  px-6
                  py-3
                  text-[10px]
                  font-bold
                  tracking-[0.15em]
                  text-white
                  shadow-md
                  transition
                  duration-200
                  hover:bg-[#493832]
                "
              >
                REGISTER
              </button>

            </>

          ) : (

            /* LOGGED-IN USER PROFILE */

            <div
              ref={dropdownRef}
              className="relative"
            >

              {/* PROFILE DROPDOWN TRIGGER */}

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
                  flex
                  items-center
                  gap-3
                  rounded-full
                  border
                  border-[#EAE6E3]
                  bg-white/70
                  p-1.5
                  pr-4
                  transition
                  hover:border-[#D7CEC7]
                  hover:bg-white
                "
              >

                {/* AVATAR */}

                <span className="
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-full
                  bg-[#281E1C]
                  text-sm
                  font-bold
                  text-white
                ">
                  {userInitial}
                </span>


                {/* USER NAME + ROLE */}

                <span className="text-left">

                  <span className="block max-w-[110px] truncate text-xs font-bold text-[#281E1C]">
                    {firstName}
                  </span>

                  <span className="block text-[9px] font-semibold uppercase tracking-[0.13em] text-[#928984]">
                    {user.role || "candidate"}
                  </span>

                </span>


                {/* DROPDOWN ARROW */}

                <svg
                  className={`
                    h-3.5
                    w-3.5
                    text-[#817873]
                    transition-transform
                    duration-200
                    ${
                      dropdownOpen
                        ? "rotate-180"
                        : ""
                    }
                  `}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>

              </button>


              {/* DESKTOP PROFILE DROPDOWN */}

              {dropdownOpen && (

                <div className="
                  absolute
                  right-0
                  top-full
                  z-[60]
                  mt-3
                  w-[270px]
                  overflow-hidden
                  rounded-[24px]
                  border
                  border-white
                  bg-[#F9F8F7]/95
                  py-2
                  shadow-[0_15px_45px_rgba(40,30,28,0.13)]
                  backdrop-blur-2xl
                ">

                  {/* PROFILE DETAILS */}

                  <div className="border-b border-[#EAE6E3] px-5 py-4">

                    <p className="truncate text-sm font-bold text-[#281E1C]">
                      {user.full_name || "User"}
                    </p>

                    <p className="mt-1 truncate text-xs text-[#928984]">
                      {user.email}
                    </p>

                    <span className="mt-3 inline-flex rounded-full bg-[#EAE5E1] px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#6F6057]">
                      {user.role || "candidate"}
                    </span>

                  </div>


                  {/* DASHBOARD LINK */}

                  {dashboardHref && (

                    <Link
                      href={dashboardHref}
                      onClick={closeMenus}
                      className="
                        flex
                        items-center
                        gap-3
                        px-5
                        py-3.5
                        text-[11px]
                        font-bold
                        tracking-wider
                        text-[#493832]
                        transition
                        hover:bg-[#EEEAE7]
                      "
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


                  {/* LOGOUT ERROR */}

                  {logoutError && (

                    <p className="mx-4 my-2 rounded-xl bg-[#F7ECE9] p-3 text-xs leading-5 text-[#873F35]">
                      {logoutError}
                    </p>

                  )}


                  {/* LOGOUT BUTTON */}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="
                      w-full
                      px-5
                      py-3
                      text-left
                      text-[11px]
                      font-bold
                      tracking-wider
                      text-[#A34D43]
                      transition
                      hover:bg-[#F4EAE7]
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {loggingOut
                      ? "LOGGING OUT..."
                      : "LOGOUT"}
                  </button>

                </div>

              )}

            </div>

          )}

        </div>


        {/* ==================================================
            MOBILE / TABLET MENU BUTTON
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
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-full
            border
            border-[#EAE6E3]
            bg-white/80
            text-[#281E1C]
            transition
            hover:bg-[#F2F0EE]
            lg:hidden
          "
        >

          {mobileOpen ? (

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>

          ) : (

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>

          )}

        </button>

      </nav>


      {/* ======================================================
          MOBILE AND TABLET MENU
      ====================================================== */}

      {mobileOpen && (

        <div className="
          mx-auto
          mt-3
          max-w-[1440px]
          rounded-[26px]
          border
          border-white/80
          bg-[#F9F8F7]/95
          px-4
          py-5
          shadow-[0_15px_45px_rgba(40,30,28,0.10)]
          backdrop-blur-2xl
          sm:px-6
          sm:py-6
          lg:hidden
        ">

          {/* MOBILE NAVIGATION LINKS */}

          <div>

            <p className="mb-4 px-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A09891]">
              Navigation
            </p>

            <ul className="space-y-2">

              {NAV_ITEMS.map((item) => {

                const active = isActivePath(item.href);

                return (

                  <li key={item.id}>

                    <Link
                      href={item.href}
                      onClick={closeMenus}
                      className={`
                        flex
                        items-center
                        justify-between
                        rounded-2xl
                        px-5
                        py-4
                        text-[11px]
                        font-bold
                        tracking-[0.15em]
                        transition-all
                        duration-200
                        ${
                          active
                            ? "bg-[#EAE5E1] text-[#281E1C] shadow-sm"
                            : "text-[#817873] hover:bg-white hover:text-[#281E1C]"
                        }
                      `}
                    >

                      {item.label}

                      {active && (

                        <span className="
                          h-1.5
                          w-1.5
                          rounded-full
                          bg-[#281E1C]
                        " />

                      )}

                    </Link>

                  </li>

                );

              })}

            </ul>

          </div>


          {/* MOBILE AUTHENTICATION SECTION */}

          <div className="mt-6 border-t border-[#EAE6E3] pt-5">

            {!user ? (

              /* NOT LOGGED IN */

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    router.push("/Auth/Login");
                  }}
                  className="
                    rounded-full
                    border
                    border-[#E7E3E0]
                    bg-white
                    px-5
                    py-3.5
                    text-[10px]
                    font-bold
                    tracking-wider
                    text-[#281E1C]
                    transition
                    hover:bg-[#F2F0EE]
                  "
                >
                  LOGIN
                </button>


                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    router.push("/Auth/Register");
                  }}
                  className="
                    rounded-full
                    bg-[#281E1C]
                    px-5
                    py-3.5
                    text-[10px]
                    font-bold
                    tracking-wider
                    text-white
                    transition
                    hover:bg-[#493832]
                  "
                >
                  REGISTER
                </button>

              </div>

            ) : (

              /* LOGGED-IN MOBILE USER */

              <div className="
                rounded-[22px]
                border
                border-white
                bg-white/75
                p-4
                shadow-sm
              ">

                {/* USER INFORMATION */}

                <ProfileInformation compact />


                {/* ROLE */}

                <div className="mt-3">

                  <span className="inline-flex rounded-full bg-[#EAE5E1] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#6F6057]">
                    {user.role || "candidate"}
                  </span>

                </div>


                {/* DASHBOARD BUTTON */}

                {dashboardHref && (

                  <Link
                    href={dashboardHref}
                    onClick={closeMenus}
                    className="
                      mt-5
                      flex
                      items-center
                      justify-center
                      gap-3
                      rounded-full
                      bg-[#281E1C]
                      px-5
                      py-3.5
                      text-[10px]
                      font-bold
                      tracking-wider
                      text-white
                      transition
                      hover:bg-[#493832]
                    "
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

                    GO TO DASHBOARD

                  </Link>

                )}


                {/* LOGOUT ERROR */}

                {logoutError && (

                  <p className="mt-3 rounded-xl bg-[#F7ECE9] p-3 text-xs leading-5 text-[#873F35]">
                    {logoutError}
                  </p>

                )}


                {/* LOGOUT BUTTON */}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="
                    mt-3
                    w-full
                    rounded-full
                    border
                    border-[#EADAD6]
                    bg-[#F9F3F1]
                    px-5
                    py-3.5
                    text-[10px]
                    font-bold
                    tracking-wider
                    text-[#A34D43]
                    transition
                    hover:bg-[#F4EAE7]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  {loggingOut
                    ? "LOGGING OUT..."
                    : "LOGOUT"}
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
