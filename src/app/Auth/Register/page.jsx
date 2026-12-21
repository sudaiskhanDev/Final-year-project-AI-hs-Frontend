"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ============================================================
// STATIC DATA — Left Panel
// ============================================================

const HIGHLIGHTS = [
  {
    icon: "⌕",
    title: "Smart Job Discovery",
    detail: "Opportunities matched to your skills, experience & goals",
  },
  {
    icon: "✧",
    title: "AI-Powered Screening",
    detail: "CV parsing, JD matching & interview scoring in one flow",
  },
  {
    icon: "↗",
    title: "One Simple Application",
    detail: "Upload once, apply to multiple roles without friction",
  },
];

const STATS = [
  { value: "1500+", label: "Resumes parsed" },
  { value: "96%", label: "Avg. fit score" },
  { value: "3.4x", label: "Faster shortlist" },
];

// ============================================================
// REGISTER PAGE
// ============================================================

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
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const redirectTimerRef = useRef(null);
  const fullNameRef = useRef(null);

  // Auto-focus first field
  useEffect(() => {
    fullNameRef.current?.focus();
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  // ============================================================
  // PASSWORD STRENGTH
  // ============================================================

  const getPasswordStrength = () => {
    const pwd = formData.password;
    if (!pwd) return { score: 0, label: "", color: "" };

    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    const map = {
      0: { label: "Too short", color: "#DC2626" },
      1: { label: "Weak", color: "#DC2626" },
      2: { label: "Fair", color: "#F59E0B" },
      3: { label: "Good", color: "#16A34A" },
      4: { label: "Strong", color: "#16A34A" },
    };

    return { score, ...map[score] };
  };

  const passwordStrength = getPasswordStrength();

  // ============================================================
  // HANDLE INPUT CHANGE
  // ============================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }

    if (errorMessage) setErrorMessage("");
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
    setTermsError(false);

    const errors = validateForm();

    // Terms check
    if (!agreeTerms) {
      setTermsError(true);
      if (Object.keys(errors).length === 0) {
        setErrorMessage("Please accept the Terms & Privacy Policy to continue.");
        return;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage("Please fix the errors below.");
      if (errors.full_name) fullNameRef.current?.focus();
      return;
    }

    if (!agreeTerms) return;

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/auth/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: formData.full_name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone_no: formData.phone_no.trim() || null,
          password: formData.password,
          confirm_password: formData.confirm_password,
          role: "candidate",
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
            backendFieldErrors[key] = Array.isArray(val) ? val[0] : String(val);
          });
          setFieldErrors(backendFieldErrors);
        }

        throw new Error(
          data?.message ||
            `Registration failed (${response.status}). Please try again.`
        );
      }

      setSuccessMessage(
        data?.message || "Registration successful! Redirecting to login..."
      );

      setFormData({
        full_name: "",
        email: "",
        phone_no: "",
        password: "",
        confirm_password: "",
      });

      redirectTimerRef.current = setTimeout(() => {
        router.push("/Auth/Login");
      }, 1500);
    } catch (error) {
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

  // ============================================================
  // INPUT STYLING
  // ============================================================

  const getInputClass = (hasError) =>
    `w-full rounded-[14px] border bg-[#F7F7F8] px-4 py-3 text-[14px] font-medium text-[#121212] placeholder:text-[#9CA3AF] transition-all duration-200 focus:outline-none focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 ${
      hasError
        ? "border-[#DC2626] bg-[#FEF2F2] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
        : "border-transparent hover:border-[#E5E7EB] focus:border-[#C83214] focus:ring-2 focus:ring-[#C83214]/15"
    }`;

  // ============================================================
  // EYE ICON
  // ============================================================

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
          strokeWidth="1.8"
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
          strokeWidth="1.8"
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
        />
      </svg>
    );

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="flex min-h-screen bg-[#F7F4F1] text-[#121212]">

      {/* ==========================================================
          LEFT PANEL — Brand / Marketing (hidden below lg)
      ========================================================== */}

      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-[#0D0D0D] p-10 lg:flex xl:p-14">

        {/* Ambient crimson glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#C83214]/25 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -right-32 h-[420px] w-[420px] rounded-full bg-[#C83214]/15 blur-[120px]"
        />

        {/* Subtle grid pattern overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* TOP: Logo */}
        <div className="relative z-10">
          <Link href="/" className="group inline-flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#0D0D0D] shadow-lg transition-transform duration-200 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19L12 5l8 14" />
                <path d="M8.5 15h7" />
              </svg>
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Job<span className="font-medium text-white/70">Nest</span>
            </span>
          </Link>
        </div>

        {/* MIDDLE: Copy + Highlights */}
        <div className="relative z-10 my-10 max-w-[460px]">

          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
            Candidate Sign Up
          </span>

          <h2 className="mt-6 text-[38px] font-bold leading-[1.08] tracking-[-0.025em] text-white xl:text-[42px]">
            Start your next{" "}
            <span className="text-[#C83214]">chapter.</span>
          </h2>

          <p className="mt-5 text-[15px] leading-7 text-white/60">
            Create your free JobNest account to discover roles that
            actually match your skills — and track every step in one
            clean dashboard.
          </p>

          {/* Highlights */}
          <ul className="mt-9 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item.title}
                className="
                  group flex items-start gap-4 rounded-[20px]
                  border border-white/10 bg-white/[0.04] p-4
                  backdrop-blur-md transition-all duration-200
                  hover:border-white/20 hover:bg-white/[0.07]
                "
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-base text-white">
                  {item.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-white">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-white/50">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {/* Stats strip */}
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-[20px] font-bold tabular-nums text-white">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[11px] text-white/45">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM: Footer */}
        <div className="relative z-10 flex items-center justify-between">
          <p className="text-[11px] text-white/40">
            © {new Date().getFullYear()} JobNest. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-[11px] text-white/40">
            <Link href="#" className="transition hover:text-white/70">
              Privacy
            </Link>
            <Link href="#" className="transition hover:text-white/70">
              Terms
            </Link>
          </div>
        </div>
      </aside>

      {/* ==========================================================
          RIGHT PANEL — Register Form
      ========================================================== */}

      <main className="flex flex-1 items-start justify-center overflow-y-auto px-6 py-10 sm:px-10 lg:items-center lg:py-12">

        <div className="w-full max-w-[520px]">

          {/* Mobile logo */}
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2.5 lg:hidden"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D0D0D] text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19L12 5l8 14" />
                <path d="M8.5 15h7" />
              </svg>
            </span>
            <span className="text-base font-bold tracking-tight text-[#121212]">
              Job<span className="font-medium text-[#6B7280]">Nest</span>
            </span>
          </Link>

          {/* Eyebrow */}
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280] shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C83214]" />
            Create Account
          </span>

          {/* Heading */}
          <h1 className="mt-5 text-[32px] font-bold leading-[1.08] tracking-[-0.025em] text-[#121212] sm:text-[36px]">
            Join JobNest.
          </h1>

          <p className="mt-2.5 text-[14px] leading-6 text-[#6B7280]">
            Fill in your details to get started. Already have an account?{" "}
            <Link
              href="/Auth/Login"
              className="font-semibold text-[#C83214] transition hover:text-[#A5270F] hover:underline"
            >
              Sign in
            </Link>
          </p>

          {/* Error Alert */}
          {errorMessage && (
            <div
              role="alert"
              className="
                mt-6 flex items-start gap-3 rounded-[14px] border
                border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3
                text-[12px] font-medium leading-5 text-[#DC2626]
              "
            >
              <span
                className="
                  flex h-5 w-5 shrink-0 items-center justify-center
                  rounded-full bg-[#DC2626] text-[11px] font-bold text-white
                "
              >
                !
              </span>
              <span className="pt-0.5">{errorMessage}</span>
            </div>
          )}

          {/* Success Alert */}
          {successMessage && (
            <div
              role="status"
              className="
                mt-6 flex items-start gap-3 rounded-[14px] border
                border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3
                text-[12px] font-medium leading-5 text-[#16A34A]
              "
            >
              <span
                className="
                  flex h-5 w-5 shrink-0 items-center justify-center
                  rounded-full bg-[#16A34A] text-[11px] font-bold text-white
                "
              >
                ✓
              </span>
              <span className="pt-0.5">{successMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>

            {/* Full Name */}
            <div>
              <label
                htmlFor="full_name"
                className="mb-2 block text-[12px] font-semibold text-[#121212]"
              >
                Full name
              </label>
              <input
                ref={fullNameRef}
                type="text"
                id="full_name"
                name="full_name"
                placeholder="John Doe"
                value={formData.full_name}
                onChange={handleChange}
                disabled={loading}
                autoComplete="name"
                aria-invalid={!!fieldErrors.full_name}
                className={getInputClass(!!fieldErrors.full_name)}
              />
              {fieldErrors.full_name && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
                  <span>↗</span> {fieldErrors.full_name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[12px] font-semibold text-[#121212]"
              >
                Email address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                autoComplete="email"
                aria-invalid={!!fieldErrors.email}
                className={getInputClass(!!fieldErrors.email)}
              />
              {fieldErrors.email && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
                  <span>↗</span> {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Phone (optional) */}
            <div>
              <label
                htmlFor="phone_no"
                className="mb-2 flex items-center justify-between text-[12px] font-semibold text-[#121212]"
              >
                <span>Phone number</span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                  Optional
                </span>
              </label>
              <input
                type="tel"
                id="phone_no"
                name="phone_no"
                placeholder="+1 234 567 890"
                value={formData.phone_no}
                onChange={handleChange}
                disabled={loading}
                autoComplete="tel"
                aria-invalid={!!fieldErrors.phone_no}
                className={getInputClass(!!fieldErrors.phone_no)}
              />
              {fieldErrors.phone_no && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
                  <span>↗</span> {fieldErrors.phone_no}
                </p>
              )}
            </div>

            {/* Password + Confirm side-by-side */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[12px] font-semibold text-[#121212]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Min. 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="new-password"
                    aria-invalid={!!fieldErrors.password}
                    className={`${getInputClass(!!fieldErrors.password)} pr-11`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="
                      absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2
                      items-center justify-center rounded-full text-[#9CA3AF]
                      transition-all duration-200 hover:bg-[#F3F4F6]
                      hover:text-[#121212]
                    "
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
                    <span>↗</span> {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirm_password"
                  className="mb-2 block text-[12px] font-semibold text-[#121212]"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirm_password"
                    name="confirm_password"
                    placeholder="Re-enter password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="new-password"
                    aria-invalid={!!fieldErrors.confirm_password}
                    className={`${getInputClass(!!fieldErrors.confirm_password)} pr-11`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="
                      absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2
                      items-center justify-center rounded-full text-[#9CA3AF]
                      transition-all duration-200 hover:bg-[#F3F4F6]
                      hover:text-[#121212]
                    "
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>
                {fieldErrors.confirm_password && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
                    <span>↗</span> {fieldErrors.confirm_password}
                  </p>
                )}
              </div>
            </div>

            {/* Password strength meter */}
            {formData.password && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF]">
                    Password strength
                  </span>
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: passwordStrength.color }}
                  >
                    {passwordStrength.label}
                  </span>
                </div>
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor:
                          i < passwordStrength.score
                            ? passwordStrength.color
                            : "#E5E7EB",
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Terms checkbox */}
            <div className="pt-1">
              <label className="flex cursor-pointer items-start gap-2.5 select-none">
                <span className="relative mt-0.5 flex shrink-0 items-center">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => {
                      setAgreeTerms(e.target.checked);
                      if (e.target.checked) setTermsError(false);
                    }}
                    disabled={loading}
                    className="peer sr-only"
                  />
                  <span
                    className={`
                      flex h-4 w-4 items-center justify-center rounded
                      border bg-white transition-all duration-150
                      peer-checked:border-[#C83214] peer-checked:bg-[#C83214]
                      peer-focus-visible:ring-2 peer-focus-visible:ring-[#C83214]/30
                      ${termsError ? "border-[#DC2626]" : "border-[#D1D5DB]"}
                    `}
                  >
                    <svg
                      className="h-3 w-3 text-white opacity-0 transition-opacity peer-checked:opacity-100"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </span>
                </span>
                <span className="text-[12px] leading-5 text-[#6B7280]">
                  I agree to the{" "}
                  <Link
                    href="#"
                    className="font-semibold text-[#121212] transition hover:text-[#C83214] hover:underline"
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="#"
                    className="font-semibold text-[#121212] transition hover:text-[#C83214] hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {termsError && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
                  <span>↗</span> Please accept the terms to continue.
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="
                mt-2 flex w-full items-center justify-center gap-2
                rounded-full bg-[#0D0D0D] px-6 py-3.5 text-[13px]
                font-semibold text-white shadow-[0_8px_20px_rgba(0,0,0,0.15)]
                transition-all duration-200 hover:bg-[#222]
                hover:-translate-y-0.5
                focus:outline-none focus:ring-2 focus:ring-[#C83214]/40
                focus:ring-offset-2
                disabled:cursor-not-allowed disabled:opacity-60
                disabled:hover:translate-y-0
              "
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5E7EB]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#F7F4F1] px-3 text-[10px] font-medium uppercase tracking-widest text-[#9CA3AF]">
                Already registered?
              </span>
            </div>
          </div>

          {/* Secondary CTA */}
          <Link
            href="/Auth/Login"
            className="
              flex w-full items-center justify-center gap-2 rounded-full
              border border-[#E5E7EB] bg-white px-6 py-3 text-[13px]
              font-medium text-[#121212] shadow-sm transition-all
              duration-200 hover:bg-[#F7F7F8] hover:-translate-y-0.5
            "
          >
            Sign in instead <span aria-hidden="true">→</span>
          </Link>

          {/* Footer trust */}
          <div className="mt-8 flex items-center justify-center gap-4 text-[11px] text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1.5">
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Secure
            </span>
            <span className="h-3 w-px bg-[#E5E7EB]" />
            <Link href="#" className="transition hover:text-[#6B7280] hover:underline">
              Privacy
            </Link>
            <span className="h-3 w-px bg-[#E5E7EB]" />
            <Link href="#" className="transition hover:text-[#6B7280] hover:underline">
              Terms
            </Link>
          </div>

        </div>
      </main>

    </div>
  );
};

export default Page;