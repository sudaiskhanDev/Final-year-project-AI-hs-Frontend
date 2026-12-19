"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Backend URL — env variable se, fallback localhost
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ============================================================
// REALISTIC MATTE-BLACK 3D CUBE COMPONENT (Reference Style)
// ============================================================
const MatteCube = ({
  size = 80,
  className = "",
  rotate = "rotateX(-24deg) rotateY(36deg) rotateZ(14deg)",
  zIndex = 10,
}) => {
  const half = size / 2;

  const faces = [
    // Front
    {
      transform: `translateZ(${half}px)`,
      background:
        "radial-gradient(circle at 25% 25%, #46464a 0%, #27272a 55%, #18181b 100%)",
    },
    // Back
    {
      transform: `rotateY(180deg) translateZ(${half}px)`,
      background: "linear-gradient(135deg, #1c1c1f 0%, #09090b 100%)",
    },
    // Right
    {
      transform: `rotateY(90deg) translateZ(${half}px)`,
      background: "linear-gradient(135deg, #2e2e32 0%, #141417 100%)",
    },
    // Left
    {
      transform: `rotateY(-90deg) translateZ(${half}px)`,
      background: "linear-gradient(135deg, #202024 0%, #0d0d10 100%)",
    },
    // Top
    {
      transform: `rotateX(90deg) translateZ(${half}px)`,
      background:
        "radial-gradient(circle at 35% 35%, #56565c 0%, #323236 60%, #1f1f22 100%)",
    },
    // Bottom
    {
      transform: `rotateX(-90deg) translateZ(${half}px)`,
      background: "linear-gradient(135deg, #111114 0%, #050507 100%)",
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
      {/* Soft Diffused Ambient Shadow */}
      <div
        className="absolute rounded-full bg-black/30 blur-2xl"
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
                "inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 0 12px rgba(0,0,0,0.65)",
            }}
          />
        ))}
      </div>
    </div>
  );
};

const Page = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_no: "",
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  // Redirect timer cleanup ke liye
  const redirectTimerRef = useRef(null);

  // Unmount pe timer clear karo
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  // ============================================================
  // HANDLE INPUT CHANGE
  // ============================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Field error clear karo us field ke liye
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

    if (!formData.full_name.trim()) {
      errors.full_name = "Full name is required.";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (formData.phone_no.trim()) {
      // Basic phone format check (digits, +, spaces, dashes, parens)
      if (!/^[+]?[\d\s\-()]{7,20}$/.test(formData.phone_no.trim())) {
        errors.phone_no = "Please enter a valid phone number.";
      }
    }

    if (!formData.password) {
      errors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    }

    if (!formData.confirm_password) {
      errors.confirm_password = "Please confirm your password.";
    } else if (formData.password !== formData.confirm_password) {
      errors.confirm_password = "Passwords do not match.";
    }

    return errors;
  };

  // ============================================================
  // HANDLE SUBMIT
  // ============================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setFieldErrors({});

    // Client-side validation
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage("Please fix the errors below.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/auth/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formData.full_name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone_no: formData.phone_no.trim() || null,
          password: formData.password,
          confirm_password: formData.confirm_password,
          role: "candidate", // hardcoded — security ke liye
        }),
      });

      // Response JSON parse karo (agar backend ne JSON return kiya)
      let data = null;
      try {
        data = await response.json();
      } catch {
        // JSON parse fail — server error ya empty response
      }

      // ---- Error case ----
      if (!response.ok || !data?.success) {
        // Backend validation errors (field-specific)
        if (data?.data && typeof data.data === "object") {
          const backendFieldErrors = {};
          Object.keys(data.data).forEach((key) => {
            const val = data.data[key];
            // DRF errors array ya string ho sakte hain
            backendFieldErrors[key] = Array.isArray(val) ? val[0] : String(val);
          });
          setFieldErrors(backendFieldErrors);
        }

        throw new Error(
          data?.message ||
            `Registration failed (${response.status}). Please try again.`
        );
      }

      // ---- Success case ----
      setSuccessMessage(
        data?.message || "Registration successful! Redirecting to login..."
      );

      // Clear form
      setFormData({
        full_name: "",
        email: "",
        phone_no: "",
        password: "",
        confirm_password: "",
      });

      // Redirect after 1.5s — timer save karo cleanup ke liye
      redirectTimerRef.current = setTimeout(() => {
        router.push("/Auth/Login");
      }, 1500);
    } catch (error) {
      // Network error (fetch throw) ya upar throw kiya hua Error
      if (error.name === "TypeError" && error.message.includes("fetch")) {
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

  // Minimal underline input style (Exact Reference Match)
  const getInputClass = (hasError) =>
    `w-full border-b bg-transparent pb-1.5 pt-1 text-[13px] text-neutral-900 placeholder:text-neutral-400/70 transition-colors focus:outline-none disabled:opacity-50 ${
      hasError
        ? "border-red-500 focus:border-red-600"
        : "border-neutral-500/80 hover:border-neutral-700 focus:border-black"
    }`;

  // Eye Icon helper
  const EyeIcon = ({ visible }) =>
    visible ? (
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
    );

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#d7d8dc] px-4 py-12 font-sans text-neutral-900">

      {/* Studio Soft Light Gradient Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,_#e7e8eb_0%,_#d7d8dc_52%,_#c8cacf_100%)]" />

      {/* ================= CENTRAL 3D CUBES SCENE ================= */}
      <div className="relative flex w-full max-w-[780px] items-center justify-center py-6 sm:py-10">

        {/* --- CUBES BEHIND / AROUND FROSTED CARD --- */}

        {/* Top-Left Tiny Cube */}
        <MatteCube
          size={34}
          zIndex={10}
          className="left-[20%] -top-2 sm:left-[22%] sm:top-[2%]"
          rotate="rotateX(-28deg) rotateY(38deg) rotateZ(-16deg)"
        />

        {/* Top-Left Small Cube */}
        <MatteCube
          size={52}
          zIndex={10}
          className="left-[14%] top-[8%] sm:left-[17%] sm:top-[10%]"
          rotate="rotateX(-22deg) rotateY(-28deg) rotateZ(12deg)"
        />

        {/* Top-Right Giant Cube (Partially Behind Frosted Card) */}
        <MatteCube
          size={164}
          zIndex={5}
          className="-top-10 right-[12%] hidden sm:block sm:-top-12 sm:right-[15%]"
          rotate="rotateX(-26deg) rotateY(36deg) rotateZ(13deg)"
        />

        {/* Right-Middle Medium Cube */}
        <MatteCube
          size={78}
          zIndex={10}
          className="right-[2%] top-[28%] sm:right-[5%]"
          rotate="rotateX(-25deg) rotateY(42deg) rotateZ(-15deg)"
        />

        {/* Left-Middle Medium Cube */}
        <MatteCube
          size={84}
          zIndex={10}
          className="left-[0%] top-[42%] sm:left-[4%]"
          rotate="rotateX(-20deg) rotateY(38deg) rotateZ(26deg)"
        />

        {/* Bottom-Left Medium Cube */}
        <MatteCube
          size={88}
          zIndex={10}
          className="bottom-[10%] left-[8%] sm:left-[11%]"
          rotate="rotateX(24deg) rotateY(38deg) rotateZ(-18deg)"
        />

        {/* Bottom-Center Large Cube (Tucked Under/Behind Card) */}
        <MatteCube
          size={146}
          zIndex={5}
          className="-bottom-16 left-[28%] sm:left-[30%]"
          rotate="rotateX(28deg) rotateY(34deg) rotateZ(22deg)"
        />

        {/* Bottom-Right Medium Cube */}
        <MatteCube
          size={74}
          zIndex={10}
          className="bottom-[8%] right-[12%] sm:right-[15%]"
          rotate="rotateX(-22deg) rotateY(34deg) rotateZ(-28deg)"
        />

        {/* Bottom-Right Tiny Cube */}
        <MatteCube
          size={30}
          zIndex={10}
          className="bottom-[2%] right-[5%] sm:right-[8%]"
          rotate="rotateX(-20deg) rotateY(45deg) rotateZ(12deg)"
        />

        {/* ================= CENTRAL FROSTED GLASS REGISTER CARD (z-20) ================= */}
        <div className="relative z-20 w-full max-w-[430px] rounded-[22px] border border-white/55 bg-[#ececef]/72 px-6 py-7 shadow-[0_28px_65px_-15px_rgba(0,0,0,0.32)] backdrop-blur-[14px] sm:px-8 sm:py-8">

          {/* Subtle Brand Row */}
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
              JobNest
            </span>
            <span className="rounded-full border border-neutral-300/70 bg-white/50 px-2.5 py-0.5 text-[10px] font-medium text-neutral-600">
              Candidate Sign Up
            </span>
          </div>

          {/* Header — Reference Typography */}
          <div className="mb-5 text-left">
            <h1 className="text-[23px] font-bold tracking-tight text-neutral-950 sm:text-[25px]">
              Create an account!
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500">
              Join JobNest to find your dream job.
            </p>
          </div>

          {/* Error / Success Messages */}
          {errorMessage && (
            <div className="mb-4 rounded-xl border border-red-200/80 bg-red-50/90 px-3 py-2 text-[11px] font-medium text-red-700">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-4 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-2 text-[11px] font-medium text-emerald-700">
              {successMessage}
            </div>
          )}

          {/* Registration Form — Minimal Underline Inputs */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>

            {/* Full Name */}
            <div>
              <label
                htmlFor="full_name"
                className="mb-1 block text-[11px] font-medium text-neutral-700"
              >
                Full Name
              </label>
              <input
                type="text"
                id="full_name"
                name="full_name"
                placeholder="John Doe"
                value={formData.full_name}
                onChange={handleChange}
                disabled={loading}
                className={getInputClass(!!fieldErrors.full_name)}
              />
              {fieldErrors.full_name && (
                <p className="mt-1 text-[10px] font-medium text-red-600">
                  {fieldErrors.full_name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-[11px] font-medium text-neutral-700"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="john@example.com"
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

            {/* Phone Number */}
            <div>
              <label
                htmlFor="phone_no"
                className="mb-1 block text-[11px] font-medium text-neutral-700"
              >
                Phone Number{" "}
                <span className="font-normal text-neutral-400">(Optional)</span>
              </label>
              <input
                type="tel"
                id="phone_no"
                name="phone_no"
                placeholder="+1 234 567 890"
                value={formData.phone_no}
                onChange={handleChange}
                disabled={loading}
                className={getInputClass(!!fieldErrors.phone_no)}
              />
              {fieldErrors.phone_no && (
                <p className="mt-1 text-[10px] font-medium text-red-600">
                  {fieldErrors.phone_no}
                </p>
              )}
            </div>

            {/* Password & Confirm Password — Side by Side on sm+ */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-[11px] font-medium text-neutral-700"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Create password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    className={`${getInputClass(!!fieldErrors.password)} pr-7`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute bottom-2 right-0 text-neutral-400 transition hover:text-neutral-700"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-[10px] font-medium text-red-600">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirm_password"
                  className="mb-1 block text-[11px] font-medium text-neutral-700"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirm_password"
                    name="confirm_password"
                    placeholder="Confirm password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    disabled={loading}
                    className={`${getInputClass(
                      !!fieldErrors.confirm_password
                    )} pr-7`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute bottom-2 right-0 text-neutral-400 transition hover:text-neutral-700"
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>
                {fieldErrors.confirm_password && (
                  <p className="mt-1 text-[10px] font-medium text-red-600">
                    {fieldErrors.confirm_password}
                  </p>
                )}
              </div>
            </div>

            {/* Solid Black Pill Submit Button (Reference Match) */}
            <button
              type="submit"
              disabled={loading}
              className="mt-3 w-full rounded-full bg-black py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_10px_20px_-6px_rgba(0,0,0,0.6)] transition hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {loading ? "Creating Account..." : "Create an account"}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-5 space-y-1.5 text-center text-[11px] text-neutral-500">
            <p>
              Already have an account?{" "}
              <Link
                href="/Auth/Login"
                className="font-semibold text-black hover:underline"
              >
                Sign in
              </Link>
            </p>
            <p className="text-[10px] text-neutral-400">
              By signing up you agree to our{" "}
              <Link href="#" className="underline hover:text-neutral-700">
                Terms
              </Link>{" "}
              &amp;{" "}
              <Link href="#" className="underline hover:text-neutral-700">
                Privacy Policy
              </Link>
              .
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Page;