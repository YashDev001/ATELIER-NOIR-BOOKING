"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { REGEX, validateField } from "@/lib/validators";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState("DETAILS");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [info, setInfo] = useState("");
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

  const validateForm = () => {
    const errs = {};
    const nameErr = validateField(
      form.name,
      REGEX.NAME,
      "Full name must be 2–60 letters without numbers."
    );
    if (nameErr) errs.name = nameErr;

    const emailErr = validateField(
      form.email,
      REGEX.EMAIL,
      "Please enter a valid email address."
    );
    if (emailErr) errs.email = emailErr;

    if (form.phone?.trim() && !REGEX.PHONE.test(form.phone.trim())) {
      errs.phone = "Enter a valid 10–13 digit phone number.";
    }

    const passErr = validateField(
      form.password,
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

    if (!validateForm()) return;

    setLoading(true);
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.email, purpose: "REGISTER" }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Could not send verification OTP.");
      return;
    }

    setStep("OTP");
    setInfo(`We sent a 6-digit verification code to ${form.email}.`);
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, otp }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Verification failed.");
      setLoading(false);
      return;
    }

    router.push("/login?registered=1");
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-[#F5F1E9]">
      <div className="mx-auto grid min-h-[calc(100vh-110px)] max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* Left: Editorial Campaign Image */}
        <div className="relative hidden overflow-hidden bg-[#111111] lg:col-span-6 lg:block">
          <img
            src={
              cms?.authRegisterImageUrl ||
              "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=85"
            }
            alt={`${cms?.brandName || "ATELIER NOIR"} Collection`}
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/30 to-[#111111]/20" />
          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-[#F5F1E9]">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E5E1DA]/80">
                Client Membership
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
                Join our private registry for early seasonal drop invitations, bespoke sizing
                records, and complimentary express delivery.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Registration Form */}
        <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:col-span-6 lg:px-14">
          <div className="w-full max-w-md border border-[#E5E1DA] bg-white p-7 sm:p-10">
            <div className="mb-6 border-b border-[#E5E1DA] pb-5 lg:hidden">
              <p className="font-display text-xl font-semibold tracking-[0.22em] text-[#111111]">
                ATELIER NOIR
              </p>
              <p className="mt-0.5 font-display text-sm italic text-[#777777]">
                Redefining Modern Luxury.
              </p>
            </div>

            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#777777]">
              Join The Atelier
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#111111]">
              {step === "DETAILS" ? "Create Account" : "Verify Your Email"}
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

            {step === "DETAILS" ? (
              <form onSubmit={handleSendOtp} noValidate className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                    Full Name
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: "" });
                    }}
                    placeholder="Aarav Mehta"
                    className={fieldErrors.name ? "border-[#B91C1C]" : ""}
                    required
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-[11px] text-[#B91C1C]">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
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
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                    Phone (Optional)
                  </label>
                  <Input
                    value={form.phone}
                    onChange={(e) => {
                      setForm({ ...form, phone: e.target.value });
                      if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: "" });
                    }}
                    placeholder="+91 98765 43210"
                    className={fieldErrors.phone ? "border-[#B91C1C]" : ""}
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-[11px] text-[#B91C1C]">{fieldErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(e) => {
                        setForm({ ...form, password: e.target.value });
                        if (fieldErrors.password)
                          setFieldErrors({ ...fieldErrors, password: "" });
                      }}
                      placeholder="Minimum 6 characters"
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
                  {loading ? "Sending Verification Code..." : "Send Verification OTP"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndRegister} className="mt-6 space-y-5">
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
                  {loading ? "Verifying..." : "Verify & Create Account"}
                </Button>
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setStep("DETAILS")}
                    className="flex items-center gap-1 text-[#777777] transition hover:text-[#111111]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Edit details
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

            <p className="mt-6 text-center text-xs text-[#777777]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#111111] underline underline-offset-4 hover:text-[#292929]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
