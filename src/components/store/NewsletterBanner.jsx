"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { REGEX } from "@/lib/validators";

export default function NewsletterBanner({ cms = null }) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [joined, setJoined] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!REGEX.EMAIL.test(email.trim())) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");
    setJoined(true);
    setEmail("");
  };

  return (
    <section className="border-t border-[#E5E1DA] bg-white py-20">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#777777]">
          {cms?.newsletterEyebrow || "Private Client Dispatch"}
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-[#111111] sm:text-4xl">
          {cms?.newsletterTitle || "Early Access to Seasonal Archives"}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#777777]">
          {cms?.newsletterSubtitle ||
            "Receive 48-hour priority invitations to limited-run drops, lookbook monographs, and private atelier privileges."}
        </p>

        {joined ? (
          <div className="mx-auto mt-7 inline-flex items-center gap-2.5 border border-[#D1FAE5] bg-[#ECFDF5] px-5 py-3 text-xs font-medium text-[#065F46]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Welcome to the Atelier. Use code{" "}
              <strong>{cms?.announcementCode || "WELCOME10"}</strong> at checkout.
            </span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-8 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <div className="flex-1 text-left">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError("");
                }}
                placeholder="Enter your email address"
                className={emailError ? "border-[#B91C1C]" : ""}
              />
              {emailError && <p className="mt-1 text-[11px] text-[#B91C1C]">{emailError}</p>}
            </div>
            <Button type="submit" className="shrink-0">
              Subscribe <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
