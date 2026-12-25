"use client";

import React, { useState } from "react";
import { useApp } from "@/components/providers/AppProvider";

export default function ContactPage() {
  const { locale } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="surface-gold-border rounded-3xl p-8 sm:p-10">
        <h1 className="font-display text-4xl font-semibold">
          {locale === "bn" ? "যোগাযোগ করুন" : "Contact ParallelLife"}
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          {locale === "bn"
            ? "মতামত, গল্পের প্রস্তাবনা বা গোপনীয়তা সংক্রান্ত প্রশ্নের জন্য আমাদের লিখুন।"
            : "Have story ideas, Bengali translation feedback, or privacy inquiries? Reach out to our team."}
        </p>

        {sent ? (
          <div className="mt-6 rounded-2xl border border-teal-500/40 bg-teal-500/10 p-5 text-sm text-teal-200">
            {locale === "bn"
              ? "আপনার বার্তাটি গৃহীত হয়েছে। আমাদের সাথে যোগাযোগের জন্য ধন্যবাদ!"
              : "Thank you for writing to ParallelLife! Your message has been recorded."}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={locale === "bn" ? "আপনার নাম" : "Your name"}
              className="w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={locale === "bn" ? "আপনার ইমেইল" : "Your email"}
              className="w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={locale === "bn" ? "আপনার বার্তা লিখুন..." : "Write your message..."}
              className="w-full rounded-xl border bg-transparent px-4 py-3 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
            <button type="submit" className="btn-primary rounded-full px-7 py-3 text-sm font-semibold">
              {locale === "bn" ? "বার্তা পাঠান" : "Send Message"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
