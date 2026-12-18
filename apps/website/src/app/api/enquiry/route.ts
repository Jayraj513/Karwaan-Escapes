import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation";

const OPERATIONS_API =
  process.env.OPERATIONS_API_URL || process.env.NEXT_PUBLIC_OPERATIONS_API_URL;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message ||
            "Please check the enquiry fields and try again.",
        },
        { status: 400 }
      );
    }

    if (OPERATIONS_API) {
      const cleanBase = OPERATIONS_API.replace(/\/$/, "");
      const backendRes = await fetch(`${cleanBase}/public/enquiries/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: parsed.data.fullName,
          mobile_number: parsed.data.mobileNumber,
          email: parsed.data.email || "",
          interested_trip: parsed.data.interestedTrip,
          number_of_travellers: parsed.data.numberOfTravellers,
          preferred_date: parsed.data.preferredDate || "",
          message: parsed.data.message,
          consent: parsed.data.consent,
        }),
      });

      const backendJson = (await backendRes.json().catch(() => ({}))) as {
        reference_code?: string;
        message?: string;
        received_at?: string;
        error?: string;
      };

      if (!backendRes.ok) {
        return NextResponse.json(
          {
            success: false,
            error:
              backendJson.error ||
              "Unable to submit your enquiry to Karwaan Operations.",
          },
          { status: backendRes.status }
        );
      }

      return NextResponse.json(
        {
          success: true,
          mode: "live",
          referenceId: backendJson.reference_code || "ENQ-LIVE",
          message:
            backendJson.message ||
            "Your enquiry has been logged with Karwaan Operations.",
          receivedAt: backendJson.received_at || new Date().toISOString(),
        },
        { status: 201 }
      );
    }

    const referenceId = `DEMO-${Date.now().toString(36).toUpperCase()}`;

    return NextResponse.json(
      {
        success: true,
        mode: "demo",
        referenceId,
        message:
          "Demo validation succeeded. Note: No live email, CRM, or WhatsApp message was sent because this website is currently running in owner-preview demo mode.",
        receivedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid request payload. Please try submitting the form again.",
      },
      { status: 400 }
    );
  }
}
