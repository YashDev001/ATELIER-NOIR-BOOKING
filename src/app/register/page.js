"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MailCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState("DETAILS");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    if (!form.name || !form.email || form.password.length < 6) {
      setError("Please fill all required fields (password min 6 characters).");
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");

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
    setInfo(`We sent a 6-digit code to ${form.email}.`);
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

    // Auto-sign in after verified registration: send & verify or redirect to /login
    // Since registration already verified email ownership, let's send them to /login or sign in
    router.push("/login?registered=1");
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-6 py-16">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
          Join The Atelier
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111827]">
          {step === "DETAILS" ? "Create Account" : "Verify Your Email"}
        </h1>

        {error && (
          <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
            {error}
          </div>
        )}
        {info && (
          <div className="mt-4 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs text-[#047857]">
            {info}
          </div>
        )}

        {step === "DETAILS" ? (
          <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Full Name
              </label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Aarav Mehta"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Email
              </label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Phone (Optional)
              </label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Password
              </label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                required
              />
            </div>

            <Button type="submit" variant="brand" className="w-full" size="lg" disabled={loading}>
              {loading ? "Sending OTP..." : "Send Verification OTP"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyAndRegister} className="mt-6 space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#6B7280]">
              <MailCheck className="h-4 w-4 text-[#4F46E5]" />
              <span>Enter the 6-digit code sent to your email</span>
            </div>
            <Input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className="tabular-nums text-center text-lg font-bold tracking-[0.4em]"
              required
            />
            <Button type="submit" variant="brand" className="w-full" size="lg" disabled={loading}>
              {loading ? "Verifying..." : "Verify & Create Account"}
            </Button>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep("DETAILS")}
                className="flex items-center gap-1 text-[#6B7280] hover:text-[#111827]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Edit details
              </button>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="font-semibold text-[#4F46E5] hover:underline"
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#6B7280]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#4F46E5] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
