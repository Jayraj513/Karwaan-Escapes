import { z } from "zod";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Formats an ISO YYYY-MM-DD date string safely without timezone shifts.
 */
export function formatDateISO(iso: string | null | undefined): string {
  if (!iso || !ISO_DATE_RE.test(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const monthLabel = MONTHS[(m ?? 1) - 1] ?? "";
  return `${String(d).padStart(2, "0")} ${monthLabel} ${y}`;
}

export function formatTripDateRange(
  start: string | null | undefined,
  end: string | null | undefined
): string {
  if (!start && !end) return "Dates TBD";
  if (start && end) {
    if (start === end) return formatDateISO(start);
    return `${formatDateISO(start)} → ${formatDateISO(end)}`;
  }
  return formatDateISO(start || end);
}

/**
 * Computes inclusive days & nights between two YYYY-MM-DD dates in UTC.
 */
export function computeTripDuration(
  start: string | null | undefined,
  end: string | null | undefined
): { days: number; nights: number; label: string } | null {
  if (!start || !end || !ISO_DATE_RE.test(start) || !ISO_DATE_RE.test(end)) {
    return null;
  }
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  const startMs = Date.UTC(sy, sm - 1, sd);
  const endMs = Date.UTC(ey, em - 1, ed);
  if (endMs < startMs) return null;
  const nights = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24));
  const days = nights + 1;
  const label =
    nights === 0
      ? "1 Day"
      : `${days} Days / ${nights} Night${nights !== 1 ? "s" : ""}`;
  return { days, nights, label };
}

export const tripDateSchema = z
  .object({
    start_date: z.string().optional().default(""),
    end_date: z.string().optional().default(""),
    booking_open_date: z.string().optional().default(""),
    booking_close_date: z.string().optional().default(""),
  })
  .superRefine((vals, ctx) => {
    const hasStart = Boolean(vals.start_date?.trim());
    const hasEnd = Boolean(vals.end_date?.trim());
    const hasOpen = Boolean(vals.booking_open_date?.trim());
    const hasClose = Boolean(vals.booking_close_date?.trim());

    if (hasStart !== hasEnd) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "Provide both Trip Start Date and Trip End Date, or leave both blank.",
      });
    }

    if (hasStart && hasEnd && vals.end_date < vals.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "Trip End Date cannot be earlier than Trip Start Date.",
      });
    }

    if (hasOpen && hasClose && vals.booking_close_date < vals.booking_open_date) {
      ctx.addIssue({
        code: "custom",
        path: ["booking_close_date"],
        message: "Booking Closing Date cannot be earlier than Booking Opening Date.",
      });
    }

    if (hasEnd) {
      if (hasOpen && vals.booking_open_date > vals.end_date) {
        ctx.addIssue({
          code: "custom",
          path: ["booking_open_date"],
          message: "Booking Opening Date cannot be after Trip End Date.",
        });
      }
      if (hasClose && vals.booking_close_date > vals.end_date) {
        ctx.addIssue({
          code: "custom",
          path: ["booking_close_date"],
          message: "Booking Closing Date cannot be after Trip End Date.",
        });
      }
    }
  });
