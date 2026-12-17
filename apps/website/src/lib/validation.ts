import { z } from "zod";

export const enquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  mobileNumber: z
    .string()
    .trim()
    .regex(
      /^[+]?[\d\s()-]{8,18}$/,
      "Please enter a valid mobile number (8 to 18 digits)."
    ),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  interestedTrip: z
    .string()
    .trim()
    .min(1, "Please select an experience or trip."),
  numberOfTravellers: z.coerce
    .number()
    .int("Number of travellers must be a whole number.")
    .min(1, "At least 1 traveller is required.")
    .max(30, "For groups larger than 30, mention details in the message box."),
  preferredDate: z.string().trim().max(80).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Please share a short note about what you are looking for.")
    .max(1200, "Message must be 1,200 characters or fewer."),
  consent: z.boolean().refine((val) => val === true, {
    message: "Please confirm you understand this is an enquiry request.",
  }),
});

export type EnquiryFormValues = z.infer<typeof enquirySchema>;
