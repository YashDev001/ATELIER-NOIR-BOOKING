"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "1";

  const [step, setStep] = useState("CREDENTIALS");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState(
    justRegistered ? "Account verified! Sign in with your email, password, and OTP." : ""
  );
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");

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
    setInfo(`We sent a 6-digit login code to ${email}.`);
  };

  const handleVerifyLogin = async (e) => {
    e.preventDefault();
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
      router.push("/account");
      router.refresh();
    }
  };

  return (
    <div className="mx-auto flex min-h-[72vh] max-w-md flex-col justify-center px-6 py-16">
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
          Member Access
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111827]">
          {step === "CREDENTIALS" ? "Sign In" : "Enter Login OTP"}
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

        {step === "CREDENTIALS" ? (
          <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <Button type="submit" variant="brand" className="w-full" size="lg" disabled={loading}>
              {loading ? "Sending OTP..." : "Continue & Send OTP"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyLogin} className="mt-6 space-y-4">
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
              {loading ? "Verifying..." : "Verify & Sign In"}
            </Button>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep("CREDENTIALS")}
                className="flex items-center gap-1 text-[#6B7280] hover:text-[#111827]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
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

        <div className="my-6 flex items-center gap-3 text-xs text-[#9CA3AF]">
          <div className="h-px flex-1 bg-[#E5E7EB]" />
          OR
          <div className="h-px flex-1 bg-[#E5E7EB]" />
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={() => signIn("google", { callbackUrl: "/account" })}
        >
          Continue with Google
        </Button>

        <p className="mt-6 text-center text-xs text-[#6B7280]">
          New to Atelier Noir?{" "}
          <Link href="/register" className="font-semibold text-[#4F46E5] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-6 py-20">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
