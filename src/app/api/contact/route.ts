import { Resend } from "resend";
import { validateContactPayload } from "@/lib/contact";
import { getResendEnv } from "@/lib/env";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Record<string, string>;
    const result = validateContactPayload({
      name: payload.name ?? "",
      email: payload.email ?? "",
      phone: payload.phone ?? "",
      subject: payload.subject ?? "",
      message: payload.message ?? "",
    });

    if (!result.data) {
      return Response.json(
        {
          error: "Validation failed.",
          fieldErrors: result.errors,
        },
        { status: 400 },
      );
    }

    const resendEnv = getResendEnv();
    const resend = new Resend(resendEnv.apiKey);

    const { data, error } = await resend.emails.send({
      from: resendEnv.from,
      to: resendEnv.to,
      replyTo: result.data.email,
      subject: `New enquiry from ${result.data.name} - ${result.data.subject}`,
      text: [
        `Name: ${result.data.name}`,
        `Email: ${result.data.email}`,
        `Phone: ${result.data.phone || "Not provided"}`,
        `Subject: ${result.data.subject}`,
        "",
        "Message:",
        result.data.message,
      ].join("\n"),
    });

    if (error) {
      return Response.json(
        {
          error: error.message || "Failed to send contact email.",
        },
        { status: 502 },
      );
    }

    return Response.json({
      success: true,
      emailId: data?.id ?? null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error.";
    return Response.json(
      {
        error: message,
      },
      { status: 500 },
    );
  }
}
