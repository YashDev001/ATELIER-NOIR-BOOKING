"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail("");
  };

  return (
    <section className="border-t border-[#E5E7EB] bg-white py-16">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
          Private Client List
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
          Early Access to Seasonal Drops
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#6B7280]">
          Join our private atelier dispatch for 48-hour early access to limited-run
          archives, lookbook previews, and member-only privileges.
        </p>

        {joined ? (
          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-5 py-3 text-sm font-medium text-[#047857]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              You&apos;re on the list! Use code <strong>WELCOME10</strong> for 10% off.
            </span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1"
            />
            <Button type="submit" variant="brand" className="shrink-0">
              Join Now <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
