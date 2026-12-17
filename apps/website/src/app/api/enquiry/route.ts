import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation";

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
