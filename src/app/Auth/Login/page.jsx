"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Backend URL
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ============================================================
// MATTE ESPRESSO 3D CUBE COMPONENT
// ============================================================

const MatteCube = ({
  size = 80,
  className = "",
  rotate = "rotateX(-24deg) rotateY(36deg) rotateZ(14deg)",
  zIndex = 10,
}) => {
  const half = size / 2;

  const faces = [
    {
      transform: `translateZ(${half}px)`,
      background:
        "radial-gradient(circle at 25% 25%, #67564C 0%, #382D29 55%, #211A18 100%)",
    },
    {
      transform: `rotateY(180deg) translateZ(${half}px)`,
      background:
        "linear-gradient(135deg, #302724 0%, #171210 100%)",
    },
    {
      transform: `rotateY(90deg) translateZ(${half}px)`,
      background:
        "linear-gradient(135deg, #514039 0%, #251D19 100%)",
    },
    {
      transform: `rotateY(-90deg) translateZ(${half}px)`,
      background:
        "linear-gradient(135deg, #392D28 0%, #1C1614 100%)",
    },
    {
      transform: `rotateX(90deg) translateZ(${half}px)`,
      background:
        "radial-gradient(circle at 35% 35%, #77665A 0%, #493A32 60%, #29201C 100%)",
    },
    {
      transform: `rotateX(-90deg) translateZ(${half}px)`,
      background:
        "linear-gradient(135deg, #241B18 0%, #100D0C 100%)",
    },
  ];

  return (
    <div
      className={`pointer-events-none absolute select-none ${className}`}
      style={{
        width: size,
        height: size,
        perspective: "1000px",
        zIndex,
      }}
    >
      {/* Ambient Shadow */}
      <div
        className="absolute rounded-full bg-[#281E1C]/30 blur-2xl"
        style={{
          width: size * 1.15,
          height: size * 1.15,
          left: -size * 0.08,
          top: size * 0.12,
        }}
      />

      {/* 3D Cube Body */}
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
          transform: rotate,
        }}
      >
        {faces.map((face, index) => (
          <div
            key={index}
            style={{
              position: "absolute",
              inset: 0,
              background: face.background,
              transform: face.transform,
              borderRadius: "8px",
              boxShadow:
                "inset 0 0 0 1px rgba(255,255,255,0.09), inset 0 0 12px rgba(0,0,0,0.65)",
            }}
          />
        ))}
      </div>
    </div>
  );
};

// ============================================================
// LOGIN PAGE
// ============================================================

const Page = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      router.replace("/");
    }
  }, [router]);

  // ============================================================
  // HANDLE INPUT CHANGE
  // ============================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // ============================================================
  // CLIENT-SIDE VALIDATION
  // ============================================================

  const validateForm = () => {
    const errors = {};

    if (!formData.email.trim()) {
      errors.email = "Email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      errors.email = "Please enter a valid email address.";
    }

    if (!formData.password) {
      errors.password = "Password is required.";
    }

    return errors;
  };

  // ============================================================
  // ROLE-BASED REDIRECT
  // ============================================================

  const getRedirectPath = (user) => {
    if (!user) return "/";
    if (user.role === "hr") return "/hr/dashboard";
    if (user.role === "admin") return "/admin/dashboard";

    return "/";
  };

  // ============================================================
  // HANDLE SUBMIT
  // ============================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setFieldErrors({});

    const errors = validateForm();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage("Please fix the errors below.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      let data = null;

      try {
        data = await response.json();
      } catch {
        // JSON parse failed
      }

      if (!response.ok || !data?.success) {
        if (data?.data && typeof data.data === "object") {
          const backendFieldErrors = {};

          Object.keys(data.data).forEach((key) => {
            const val = data.data[key];

            backendFieldErrors[key] = Array.isArray(val)
              ? val[0]
              : String(val);
          });

          setFieldErrors(backendFieldErrors);
        }

        throw new Error(
          data?.message ||
            `Login failed (${response.status}). Please try again.`
        );
      }

      const { user, access } = data?.data || {};

      if (!access) {
        throw new Error("Access token not received from server.");
      }

      if (!user) {
        throw new Error("User data not received from server.");
      }

      // Store user and access token
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("accessToken", access);

      setSuccessMessage(
        data?.message || "Login successful! Redirecting..."
      );

      const redirectPath = getRedirectPath(user);

      setTimeout(() => {
        router.push(redirectPath);
        router.refresh();
      }, 800);
    } catch (error) {
      if (
        error.name === "TypeError" &&
        error.message.includes("fetch")
      ) {
        setErrorMessage(
          "Unable to connect to server. Please check your internet connection and try again."
        );
      } else {
        setErrorMessage(
          error.message || "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // INPUT STYLING
  // ============================================================

  const getInputClass = (hasError) =>
    `w-full border-b bg-transparent pb-2 pt-1 text-[13px] text-[#281E1C] placeholder:text-[#A39A92] transition-colors focus:outline-none disabled:opacity-50 ${
      hasError
        ? "border-red-500 focus:border-red-600"
        : "border-[#B9AEA5] hover:border-[#76645A] focus:border-[#281E1C]"
    }`;

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#EAEAE8] px-4 py-16 font-sans text-[#281E1C]">

      {/* Warm Studio Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,_#F5F3F0_0%,_#EAEAE8_52%,_#D8D5D0_100%)]" />

      {/* Soft Ambient Lighting */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/30 blur-[100px]" />

      {/* ================= CENTRAL 3D CUBES SCENE ================= */}
      <div className="relative flex w-full max-w-[760px] items-center justify-center py-6 sm:py-10">

        {/* Top-Left Tiny Cube */}
        <MatteCube
          size={34}
          zIndex={10}
          className="left-[24%] top-[2%] sm:left-[26%] sm:top-[4%]"
          rotate="rotateX(-28deg) rotateY(38deg) rotateZ(-16deg)"
        />

        {/* Top-Left Small Cube */}
        <MatteCube
          size={52}
          zIndex={10}
          className="left-[19%] top-[11%] sm:left-[22%] sm:top-[13%]"
          rotate="rotateX(-22deg) rotateY(-28deg) rotateZ(12deg)"
        />

        {/* Top-Right Giant Cube */}
        <MatteCube
          size={158}
          zIndex={5}
          className="-top-6 right-[14%] hidden sm:block sm:-top-8 sm:right-[17%]"
          rotate="rotateX(-26deg) rotateY(36deg) rotateZ(13deg)"
        />

        {/* Right-Middle Medium Cube */}
        <MatteCube
          size={78}
          zIndex={10}
          className="right-[4%] top-[34%] sm:right-[7%]"
          rotate="rotateX(-25deg) rotateY(42deg) rotateZ(-15deg)"
        />

        {/* Left-Middle Medium Cube */}
        <MatteCube
          size={82}
          zIndex={10}
          className="left-[2%] top-[46%] sm:left-[6%]"
          rotate="rotateX(-20deg) rotateY(38deg) rotateZ(26deg)"
        />

        {/* Bottom-Left Medium Cube */}
        <MatteCube
          size={88}
          zIndex={10}
          className="bottom-[14%] left-[11%] sm:left-[14%]"
          rotate="rotateX(24deg) rotateY(38deg) rotateZ(-18deg)"
        />

        {/* Bottom-Center Large Cube */}
        <MatteCube
          size={142}
          zIndex={5}
          className="-bottom-12 left-[29%] sm:left-[32%]"
          rotate="rotateX(28deg) rotateY(34deg) rotateZ(22deg)"
        />

        {/* Bottom-Right Medium Cube */}
        <MatteCube
          size={74}
          zIndex={10}
          className="bottom-[14%] right-[15%] sm:right-[18%]"
          rotate="rotateX(-22deg) rotateY(34deg) rotateZ(-28deg)"
        />

        {/* Bottom-Right Tiny Cube */}
        <MatteCube
          size={30}
          zIndex={10}
          className="bottom-[6%] right-[8%] sm:right-[10%]"
          rotate="rotateX(-20deg) rotateY(45deg) rotateZ(12deg)"
        />

        {/* ================= FROSTED GLASS LOGIN CARD ================= */}
        <div className="relative z-20 w-full max-w-[375px] rounded-[28px] border border-white/80 bg-[#F8F7F4]/85 px-7 py-8 shadow-[0_28px_65px_-15px_rgba(40,30,28,0.16)] backdrop-blur-[24px] sm:px-9 sm:py-10">

          {/* Header */}
          <div className="mb-7 text-left">
            <h1 className="text-[23px] font-bold tracking-tight text-[#281E1C] sm:text-[25px]">
              Welcome Back!
            </h1>

            <p className="mt-1 text-xs text-[#89817A]">
              Let&apos;s get back on track.
            </p>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="mb-4 rounded-xl border border-red-200/80 bg-red-50/90 px-3 py-2 text-[11px] font-medium text-red-700">
              {errorMessage}
            </div>
          )}

          {/* Success Alert */}
          {successMessage && (
            <div className="mb-4 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-2 text-[11px] font-medium text-emerald-700">
              {successMessage}
            </div>
          )}

          {/* Login Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
            noValidate
          >

            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-[11px] font-semibold text-[#51453E]"
              >
                Email
              </label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                className={getInputClass(!!fieldErrors.email)}
              />

              {fieldErrors.email && (
                <p className="mt-1 text-[10px] font-medium text-red-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-[11px] font-semibold text-[#51453E]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  className={`${getInputClass(
                    !!fieldErrors.password
                  )} pr-8`}
                />

                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="absolute bottom-2 right-0 text-[#A0978F] transition hover:text-[#281E1C]"
                >
                  {showPassword ? (
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>

              {fieldErrors.password && (
                <p className="mt-1 text-[10px] font-medium text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full rounded-full bg-[#281E1C] py-3 text-xs font-semibold tracking-wide text-white shadow-[0_10px_24px_-8px_rgba(40,30,28,0.45)] transition-all duration-300 hover:bg-[#493832] focus:outline-none focus:ring-2 focus:ring-[#756258] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>

          {/* Sign Up and Privacy Footer */}
          <div className="mt-7 space-y-2 text-center text-[11px] text-[#89817A]">
            <p>
              Don&apos;t have an account?{" "}
              <Link
                href="/Auth/Register"
                className="font-bold text-[#281E1C] transition hover:text-[#806B5E] hover:underline"
              >
                Sign up
              </Link>
            </p>

            <p className="text-[10px] text-[#A49C94]">
              <Link
                href="#"
                className="transition hover:text-[#51453E] hover:underline"
              >
                Privacy details
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;