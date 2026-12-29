"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { site } from "@/lib/content";
import { PillButton } from "@/components/ui/PillButton";

// The site is a static export, so Web3Forms relays submissions to the inbox.
const endpoint = "https://api.web3forms.com/submit";
// Public form ID, intended for client-side code.
const formId = "beadc06b-2f0c-42ed-8ebf-51f8c7569b32";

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
  const reduceMotion = useReducedMotion();
  const sentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== "success") return;
    // Keep keyboard and screen reader focus where the form was.
    sentRef.current?.focus({ preventScroll: true });
    sentRef.current?.scrollIntoView({ block: "nearest" });
  }, [status]);

  const reset = () => {
    setName("");
    setEmail("");
    setCompany("");
    setProjectType("");
    setMessage("");
    setError("");
    setStatus("idle");
  };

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
          access_key: formId,
          subject: `Inquiry from ${name.trim()}`,
          from_name: "omarkhuddose.site",
          name: name.trim(),
          email: email.trim(),
          ...(company.trim() && { company: company.trim() }),
          ...(projectType.trim() && { "project type": projectType.trim() }),
          message: message.trim(),
        }),
        signal: AbortSignal.timeout(30000),
      });
      const result = (await response.json()) as { success?: boolean };
      if (!response.ok || result.success !== true) {
        throw new Error("Submission was not accepted");
      }
      setStatus("success");
    } catch {
      setStatus("error");
      setError(`Your message couldn't be sent. Try again, or email ${site.email}.`);
    }
  };

  if (status === "success") {
    const ease = [0.22, 1, 0.36, 1] as const;
    return (
      <div ref={sentRef} tabIndex={-1} className="max-w-md outline-none">
        <motion.div
          aria-hidden
          className="h-px origin-left bg-[#ffffff]/25"
          initial={reduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, ease }}
        />
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease }}
        >
          <div role="status">
            <p className="mt-8 flex items-center text-[11px] uppercase tracking-[0.24em] text-[#ffffff]/60">
              <span aria-hidden className="mr-3 inline-block size-[5px] shrink-0 bg-[#880105]" />
              Note received
            </p>
            <h2 className="mt-4 break-words text-[1.25rem] font-medium uppercase leading-[1.2] tracking-[0.05em] md:text-[1.6rem]">
              Thank you, {name.trim().split(/\s+/)[0]}
            </h2>
            <p className="mt-4 text-[15px] font-light leading-[1.8] text-[#ffffff]/60">
              I&apos;ll read it carefully and get back to you at{" "}
              <span className="font-normal [overflow-wrap:anywhere] text-[#ffffff]">{email.trim()}</span>.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
            <PillButton href="/work">See my work</PillButton>
            <PillButton onClick={reset} className="text-[#ffffff]/60">
              Write another note
            </PillButton>
          </div>
        </motion.div>
      </div>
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
