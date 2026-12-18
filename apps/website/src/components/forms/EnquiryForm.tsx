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
        className="border border-gold/35 bg-forest/55 p-8 text-ivory sm:p-10"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-1 h-6 w-6 shrink-0 text-gold"
            aria-hidden="true"
          />
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
              {result.mode === "live"
                ? `Enquiry Logged — Ref: ${result.referenceId}`
                : `Demo Form Validated — Ref: ${result.referenceId}`}
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-ivory">
              {result.mode === "live"
                ? "Enquiry Recorded with Karwaan Operations"
                : "Enquiry Preview Recorded (Demo Mode)"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory/90">
              {result.message}
            </p>
            {result.mode === "demo" ? (
              <div className="mt-5 border border-stone/20 bg-charcoal/75 p-4 text-xs text-stone">
                <strong className="text-ivory">Important transparency note:</strong>{" "}
                Because no live email service, database, or WhatsApp business
                number is connected yet, this submission has{" "}
                <strong className="text-ivory">not</strong> been transmitted to
                the Karwaan Escapes team. Once backend APIs are connected, this
                exact flow will deliver confirmed enquiries.
              </div>
            ) : (
              <div className="mt-5 border border-emerald-400/25 bg-charcoal/75 p-4 text-xs text-stone">
                Your enquiry has been stored in Karwaan Operations for follow-up.
                Confirmed seats are reserved only after payment verification.
              </div>
            )}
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
              className="mt-6 min-h-[44px] border border-gold bg-gold px-5 py-3 text-xs font-semibold tracking-[0.18em] text-charcoal uppercase transition-colors hover:bg-[#efd662]"
            >
              Test Another Enquiry
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  const inputClass =
    "mt-2 min-h-[44px] w-full border border-stone/25 bg-charcoal/90 px-4 py-3 text-sm text-ivory placeholder:text-stone/60 transition-colors focus:border-gold focus:outline-none";

  return (
    <ScrollReveal>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="border border-stone/20 bg-charcoal/70 p-6 text-ivory backdrop-blur-md sm:p-10"
      >
        <div className="mb-8 flex items-start gap-3 border border-stone/20 bg-charcoal/70 p-4 text-xs leading-relaxed text-stone">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-gold"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold text-ivory">
              Demo Mode Active:
            </strong>{" "}
            This form performs full client &amp; server Zod validation and
            returns a demo reference ID. No real message or booking is
            transmitted until the owner connects live communication channels.
          </p>
        </div>

        <AnimatePresence>
          {serverError && (
            <motion.div
              role="alert"
              initial={prefersReduced ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-6 flex items-start gap-3 border border-red-400/40 bg-red-950/45 p-4 text-sm text-red-200"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
                aria-hidden="true"
              />
              <span>{serverError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="fullName"
              className="block font-mono text-[11px] font-medium tracking-[0.18em] text-ivory uppercase"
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
              className={inputClass}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-red-300">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="mobileNumber"
              className="block font-mono text-[11px] font-medium tracking-[0.18em] text-ivory uppercase"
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
              className={inputClass}
            />
            {errors.mobileNumber && (
              <p className="mt-1.5 text-xs text-red-300">
                {errors.mobileNumber}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block font-mono text-[11px] font-medium tracking-[0.18em] text-ivory uppercase"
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
              className={inputClass}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-300">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="interestedTrip"
              className="block font-mono text-[11px] font-medium tracking-[0.18em] text-ivory uppercase"
            >
              Interested Experience / Trip <span aria-hidden="true">*</span>
            </label>
            <select
              id="interestedTrip"
              name="interestedTrip"
              value={interestedTrip}
              onChange={(e) => setInterestedTrip(e.target.value)}
              className={inputClass}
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
              <p className="mt-1.5 text-xs text-red-300">
                {errors.interestedTrip}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="numberOfTravellers"
              className="block font-mono text-[11px] font-medium tracking-[0.18em] text-ivory uppercase"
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
              className={inputClass}
            />
            {errors.numberOfTravellers && (
              <p className="mt-1.5 text-xs text-red-300">
                {errors.numberOfTravellers}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="preferredDate"
              className="block font-mono text-[11px] font-medium tracking-[0.18em] text-ivory uppercase"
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
              className={inputClass}
            />
            {errors.preferredDate && (
              <p className="mt-1.5 text-xs text-red-300">
                {errors.preferredDate}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <label
            htmlFor="message"
            className="block font-mono text-[11px] font-medium tracking-[0.18em] text-ivory uppercase"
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
            className={inputClass}
          />
          {errors.message && (
            <p className="mt-1.5 text-xs text-red-300">{errors.message}</p>
          )}
        </div>

        <div className="mt-6">
          <label className="flex min-h-[44px] cursor-pointer items-start gap-3 py-1 text-xs leading-relaxed text-stone">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-gold"
            />
            <span>
              I understand this is a trip enquiry preview in demo mode and not a
              confirmed booking or payment.
            </span>
          </label>
          {errors.consent && (
            <p className="mt-1.5 text-xs text-red-300">{errors.consent}</p>
          )}
        </div>

        <div className="mt-8">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] items-center justify-center gap-2.5 border border-gold bg-gold px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-charcoal uppercase transition-colors hover:bg-[#efd662] disabled:cursor-not-allowed disabled:opacity-65"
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
