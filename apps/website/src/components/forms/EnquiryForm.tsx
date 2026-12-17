"use client";

import { AlertTriangle, CheckCircle2, Info, Loader2, Send } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { submitEnquiry } from "@/lib/api-client";
import { enquirySchema } from "@/lib/validation";
import type { EnquiryResponse, Trip } from "@/types/trip";

interface EnquiryFormProps {
  trips: Trip[];
}

type FieldErrors = Partial<
  Record<
    | "fullName"
    | "mobileNumber"
    | "email"
    | "interestedTrip"
    | "numberOfTravellers"
    | "preferredDate"
    | "message"
    | "consent",
    string
  >
>;

export function EnquiryForm({ trips }: EnquiryFormProps) {
  const searchParams = useSearchParams();
  const preselectedTrip = searchParams.get("trip") || "";
  const prefersReduced = useReducedMotion();

  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [interestedTrip, setInterestedTrip] = useState(
    preselectedTrip || trips[0]?.title || "General / Custom Group Enquiry"
  );
  const [numberOfTravellers, setNumberOfTravellers] = useState("2");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<EnquiryResponse | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    setServerError(null);

    const payload = {
      fullName,
      mobileNumber,
      email,
      interestedTrip,
      numberOfTravellers: Number(numberOfTravellers),
      preferredDate,
      message,
      consent,
    };

    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitEnquiry(parsed.data);
      setResult(response);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Something went wrong while validating your enquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <motion.div
        role="status"
        initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="border border-forest/20 bg-ivory-soft p-8 sm:p-10"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-1 h-6 w-6 shrink-0 text-forest"
            aria-hidden="true"
          />
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-gold-muted uppercase">
              Demo Form Validated — Ref: {result.referenceId}
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-forest">
              Enquiry Preview Recorded (Demo Mode)
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-forest/85">
              {result.message}
            </p>
            <div className="mt-5 border border-forest/15 bg-ivory p-4 text-xs text-forest/80">
              <strong>Important transparency note:</strong> Because no live
              email service, database, or WhatsApp business number is connected
              yet, this submission has <strong>not</strong> been transmitted to
              the Karwaan Escapes team. Once backend APIs are connected, this
              exact flow will deliver confirmed enquiries.
            </div>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setFullName("");
                setMobileNumber("");
                setEmail("");
                setPreferredDate("");
                setMessage("");
                setConsent(false);
              }}
              className="mt-6 border border-forest bg-forest px-5 py-3 text-xs font-semibold tracking-[0.18em] text-ivory uppercase transition-colors hover:bg-forest-light"
            >
              Test Another Enquiry
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <ScrollReveal>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="border border-forest/15 bg-ivory-soft/65 p-6 sm:p-10"
      >
      <div className="mb-8 flex items-start gap-3 border border-forest/15 bg-ivory p-4 text-xs leading-relaxed text-forest/80">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
          aria-hidden="true"
        />
        <p>
          <strong className="font-semibold text-forest">
            Demo Mode Active:
          </strong>{" "}
          This form performs full client &amp; server Zod validation and returns
          a demo reference ID. No real message or booking is transmitted until
          the owner connects live communication channels.
        </p>
      </div>

      <AnimatePresence>
        {serverError && (
          <motion.div
            role="alert"
            initial={prefersReduced ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mb-6 flex items-start gap-3 border border-red-800/30 bg-red-950/10 p-4 text-sm text-red-900"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="fullName"
            className="block font-mono text-[11px] font-medium tracking-[0.18em] text-forest uppercase"
          >
            Full Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-2 w-full border border-forest/25 bg-ivory px-4 py-3 text-sm text-forest placeholder:text-stone-dark/70 focus:border-forest focus:outline-none"
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-red-800">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="mobileNumber"
            className="block font-mono text-[11px] font-medium tracking-[0.18em] text-forest uppercase"
          >
            Mobile Number <span aria-hidden="true">*</span>
          </label>
          <input
            id="mobileNumber"
            name="mobileNumber"
            type="tel"
            autoComplete="tel"
            required
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="+91 XXXXX XXXXX"
            className="mt-2 w-full border border-forest/25 bg-ivory px-4 py-3 text-sm text-forest placeholder:text-stone-dark/70 focus:border-forest focus:outline-none"
          />
          {errors.mobileNumber && (
            <p className="mt-1.5 text-xs text-red-800">{errors.mobileNumber}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block font-mono text-[11px] font-medium tracking-[0.18em] text-forest uppercase"
          >
            Email Address (Optional)
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-2 w-full border border-forest/25 bg-ivory px-4 py-3 text-sm text-forest placeholder:text-stone-dark/70 focus:border-forest focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-800">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="interestedTrip"
            className="block font-mono text-[11px] font-medium tracking-[0.18em] text-forest uppercase"
          >
            Interested Experience / Trip <span aria-hidden="true">*</span>
          </label>
          <select
            id="interestedTrip"
            name="interestedTrip"
            value={interestedTrip}
            onChange={(e) => setInterestedTrip(e.target.value)}
            className="mt-2 w-full border border-forest/25 bg-ivory px-4 py-3 text-sm text-forest focus:border-forest focus:outline-none"
          >
            {trips.map((trip) => (
              <option key={trip.id} value={trip.title}>
                {trip.title} (Demo)
              </option>
            ))}
            <option value="General / Custom Group Enquiry">
              General / Custom Group Enquiry
            </option>
          </select>
          {errors.interestedTrip && (
            <p className="mt-1.5 text-xs text-red-800">
              {errors.interestedTrip}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="numberOfTravellers"
            className="block font-mono text-[11px] font-medium tracking-[0.18em] text-forest uppercase"
          >
            Number of Travellers <span aria-hidden="true">*</span>
          </label>
          <input
            id="numberOfTravellers"
            name="numberOfTravellers"
            type="number"
            min={1}
            max={30}
            required
            value={numberOfTravellers}
            onChange={(e) => setNumberOfTravellers(e.target.value)}
            className="mt-2 w-full border border-forest/25 bg-ivory px-4 py-3 text-sm text-forest focus:border-forest focus:outline-none"
          />
          {errors.numberOfTravellers && (
            <p className="mt-1.5 text-xs text-red-800">
              {errors.numberOfTravellers}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="preferredDate"
            className="block font-mono text-[11px] font-medium tracking-[0.18em] text-forest uppercase"
          >
            Preferred Month / Date (Optional)
          </label>
          <input
            id="preferredDate"
            name="preferredDate"
            type="text"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            placeholder="e.g. Weekend in Monsoon / Post-October"
            className="mt-2 w-full border border-forest/25 bg-ivory px-4 py-3 text-sm text-forest placeholder:text-stone-dark/70 focus:border-forest focus:outline-none"
          />
          {errors.preferredDate && (
            <p className="mt-1.5 text-xs text-red-800">
              {errors.preferredDate}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <label
          htmlFor="message"
          className="block font-mono text-[11px] font-medium tracking-[0.18em] text-forest uppercase"
        >
          Additional Message <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your group, preferred pace, or questions you'd like clarified..."
          className="mt-2 w-full border border-forest/25 bg-ivory px-4 py-3 text-sm text-forest placeholder:text-stone-dark/70 focus:border-forest focus:outline-none"
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-800">{errors.message}</p>
        )}
      </div>

      <div className="mt-6">
        <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-forest/85">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-forest"
          />
          <span>
            I understand this is a trip enquiry preview in demo mode and not a
            confirmed booking or payment.
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1.5 text-xs text-red-800">{errors.consent}</p>
        )}
      </div>

      <div className="mt-8">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2.5 bg-forest px-7 py-4 text-xs font-semibold tracking-[0.18em] text-ivory uppercase transition-colors hover:bg-forest-light disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Validating Enquiry…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit Demo Enquiry
            </>
          )}
        </button>
      </div>
      </form>
    </ScrollReveal>
  );
}
