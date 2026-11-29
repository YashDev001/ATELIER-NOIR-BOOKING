"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { MailCheck, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { REGEX, validateField } from "@/lib/validators";

function LoginForm() {
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "1";

  const [step, setStep] = useState("CREDENTIALS");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [info, setInfo] = useState(
    justRegistered ? "Account verified. Sign in with your email, password, and OTP." : ""
  );
  const [loading, setLoading] = useState(false);
  const [cms, setCms] = useState(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setCms(d.settings);
      })
      .catch(() => {});
  }, []);

  const validateCredentials = () => {
    const errs = {};
    const emailErr = validateField(email, REGEX.EMAIL, "Please enter a valid email address.");
    if (emailErr) errs.email = emailErr;
    const passErr = validateField(
      password,
      REGEX.PASSWORD,
      "Password must be at least 6 characters."
    );
    if (passErr) errs.password = passErr;
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError("");
    setInfo("");

    if (!validateCredentials()) return;

    setLoading(true);
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, purpose: "LOGIN" }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Could not send login OTP.");
      return;
    }

    setStep("OTP");
    setInfo(`A 6-digit verification code has been sent to ${email}.`);
  };

  const handleVerifyLogin = async (e) => {
    e.preventDefault();
    if (!REGEX.OTP.test(otp.trim())) {
      setError("Please enter a valid 6-digit verification code.");
      return;
    }

    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      otp,
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      setError(res.error);
    } else {
      window.location.href = "/account";
    }
  };

  const handleForgotPassword = () => {
    setError("");
    setInfo(
      "Password recovery is handled via our private client concierge. Sign in with Google or contact concierge@ateliernoir.com."
    );
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-[#F5F1E9]">
      <div className="mx-auto grid min-h-[calc(100vh-110px)] max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* Left: Editorial Campaign Image */}
        <div className="relative hidden overflow-hidden bg-[#111111] lg:col-span-6 lg:block">
          <img
            src={
              cms?.authLoginImageUrl ||
              "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85"
            }
            alt={`${cms?.brandName || "ATELIER NOIR"} Editorial Campaign`}
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/30 to-[#111111]/20" />
          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-[#F5F1E9]">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5E1DA]/80">
                Maison Privée
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[0.2em] text-white">
                {cms?.brandName || "ATELIER NOIR"}
              </h2>
            </div>

            <div className="max-w-md">
              <p className="font-display text-4xl font-normal italic leading-tight text-white">
                {cms?.brandTagline || "Redefining Modern Luxury."}
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#E5E1DA]/80">
                Access your private wardrobe archive, saved silhouettes, and express atelier
                order tracking.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Clean Luxury Form */}
        <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:col-span-6 lg:px-14">
          <div className="w-full max-w-md border border-[#E5E1DA] bg-white p-7 sm:p-10">
            {/* Mobile Brand Header */}
            <div className="mb-6 border-b border-[#E5E1DA] pb-5 lg:hidden">
              <p className="font-display text-xl font-semibold tracking-[0.22em] text-[#111111]">
                ATELIER NOIR
              </p>
              <p className="mt-0.5 font-display text-sm italic text-[#777777]">
                Redefining Modern Luxury.
              </p>
            </div>

            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#777777]">
              Private Member Access
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#111111]">
              {step === "CREDENTIALS" ? "Welcome Back" : "Verify Identity"}
            </h1>

            {error && (
              <div className="mt-5 border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]">
                {error}
              </div>
            )}
            {info && (
              <div className="mt-5 border border-[#D1FAE5] bg-[#ECFDF5] px-3.5 py-2.5 text-xs text-[#065F46]">
                {info}
              </div>
            )}

            {step === "CREDENTIALS" ? (
              <form onSubmit={handleSendOtp} noValidate className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]"
                  >
                    Email Address
                  </label>
                  <Input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: "" });
                    }}
                    placeholder="client@ateliernoir.com"
                    className={fieldErrors.email ? "border-[#B91C1C]" : ""}
                    required
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-[11px] text-[#B91C1C]">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] text-[#777777] underline-offset-4 transition hover:text-[#111111] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password)
                          setFieldErrors({ ...fieldErrors, password: "" });
                      }}
                      placeholder="••••••••"
                      className={`pr-10 ${fieldErrors.password ? "border-[#B91C1C]" : ""}`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] transition hover:text-[#111111]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1 text-[11px] text-[#B91C1C]">{fieldErrors.password}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? "Sending Verification Code..." : "Continue & Send OTP"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyLogin} className="mt-6 space-y-5">
                <div className="flex items-center gap-2 text-xs text-[#777777]">
                  <MailCheck className="h-4 w-4 text-[#111111]" />
                  <span>Enter the 6-digit code sent to your email</span>
                </div>
                <Input
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className="tabular-nums text-center text-lg font-medium tracking-[0.45em]"
                  required
                />
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? "Verifying..." : "Verify & Sign In"}
                </Button>
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setStep("CREDENTIALS")}
                    className="flex items-center gap-1 text-[#777777] transition hover:text-[#111111]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="font-medium text-[#111111] underline underline-offset-4"
                  >
                    Resend OTP
                  </button>
                </div>
              </form>
            )}

            <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#777777]">
              <div className="h-px flex-1 bg-[#E5E1DA]" />
              Or
              <div className="h-px flex-1 bg-[#E5E1DA]" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="lg"
              onClick={() => signIn("google", { callbackUrl: "/account" })}
            >
              Continue with Google
            </Button>

            <p className="mt-6 text-center text-xs text-[#777777]">
              New to ATELIER NOIR?{" "}
              <Link
                href="/register"
                className="font-medium text-[#111111] underline underline-offset-4 hover:text-[#292929]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-6 py-20 text-center text-xs uppercase tracking-[0.2em] text-[#777777]">
          Loading Atelier Access...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
