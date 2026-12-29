"use client";

import { useState } from "react";
import { site } from "@/lib/content";
import { PillButton } from "@/components/ui/PillButton";

// The site is a static export, so FormSubmit relays submissions to the inbox.
const endpoint = `https://formsubmit.co/ajax/${site.email}`;

const label = "block text-[11px] uppercase tracking-[0.24em] text-[#ffffff]/45";
const field =
  "mt-2 w-full border-b border-[#ffffff]/25 bg-transparent py-3 text-[15px] tracking-[0.02em] text-[#ffffff] placeholder:text-[#ffffff]/30 outline-none transition-colors duration-300 focus:border-[#ffffff]";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === "submitting") return;
    if (
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      message.trim().length < 8
    ) {
      setStatus("idle");
      setError("Name, a real email, and a note of at least 8 characters are required.");
      return;
    }
    setError("");
    setStatus("submitting");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          ...(company.trim() && { company: company.trim() }),
          ...(projectType.trim() && { "project type": projectType.trim() }),
          message: message.trim(),
          _replyto: email.trim(),
          _subject: `Inquiry from ${name.trim()}`,
          _template: "table",
          _captcha: "false",
        }),
        signal: AbortSignal.timeout(30000),
      });
      const result = (await response.json()) as { success?: string | boolean };
      // FormSubmit reports refusals as HTTP 200 with success: "false".
      if (!response.ok || String(result.success) !== "true") {
        throw new Error("Submission was not accepted");
      }
      setStatus("success");
    } catch {
      setStatus("error");
      setError(`Your message couldn't be sent. Try again, or email ${site.email}.`);
    }
  };

  if (status === "success") {
    return (
      <p className="text-[15px] leading-[1.8] text-[#ffffff]/70" role="status">
        Sent. I&apos;ll reply to {email.trim()}.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8" aria-busy={status === "submitting"} noValidate>
      <div className="grid gap-8 sm:grid-cols-2 sm:gap-x-6">
        <label className="block">
          <span className={label}>Your name</span>
          <input
            name="name"
            autoComplete="name"
            placeholder="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={field}
          />
        </label>
        <label className="block">
          <span className={label}>Your email</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={field}
          />
        </label>
        <label className="block">
          <span className={label}>Company / optional</span>
          <input
            name="company"
            autoComplete="organization"
            placeholder="Company name"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            className={field}
          />
        </label>
        <label className="block">
          <span className={label}>Project type</span>
          <input
            name="projectType"
            placeholder="Identity, product, web…"
            value={projectType}
            onChange={(event) => setProjectType(event.target.value)}
            className={field}
          />
        </label>
      </div>
      <label className="block">
        <span className={label}>Tell me about the project</span>
        <textarea
          name="details"
          rows={4}
          placeholder="Project details, timing and budget."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className={`${field} resize-y`}
        />
      </label>
      {error ? (
        <p className="text-[13px] text-[#ffffff]/70" role="alert">
          {error}
        </p>
      ) : null}
      <PillButton type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending…" : "Email me"}
      </PillButton>
    </form>
  );
}
