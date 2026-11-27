import { Resend } from "resend";
import { getResendEnv } from "@/lib/env";
import { getAuditRequestContext, getPortalAuthContext, recordAuditEvent } from "@/lib/portal-server";
import { isDocumentCategory, isStaffRole } from "@/lib/portal";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type RequestPayload = {
  category?: string;
  clientId?: string;
  dueDate?: string | null;
  message?: string | null;
};

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const adminSupabase = createSupabaseAdminClient();
  const { user, profile } = await getPortalAuthContext(supabase);

  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!isStaffRole(profile?.role)) {
    return Response.json({ error: "Staff access required." }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as RequestPayload | null;

  if (!body?.clientId || !body.category || !isDocumentCategory(body.category)) {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const normalizedDueDate = body.dueDate?.trim() ? body.dueDate : null;
  const normalizedMessage = body.message?.trim() ? body.message.trim() : null;

  const { data: client } = await supabase
    .from("clients")
    .select("company_name, contact_email, id")
    .eq("id", body.clientId)
    .maybeSingle();

  if (!client) {
    return Response.json({ error: "Client record not found." }, { status: 404 });
  }

  const { data: insertedRequest, error: insertError } = await supabase
    .from("document_requests")
    .insert({
      category: body.category,
      client_id: body.clientId,
      due_date: normalizedDueDate,
      message: normalizedMessage,
      requested_by: user.id,
    })
    .select("id")
    .single();

  if (insertError) {
    return Response.json({ error: insertError.message }, { status: 500 });
  }

  await recordAuditEvent(supabase, {
    action: "request_created",
    client_id: body.clientId,
    metadata: {
      category: body.category,
      dueDate: normalizedDueDate,
      requestId: insertedRequest.id,
    },
    user_id: user.id,
    ...getAuditRequestContext(request),
  });

  try {
    const { data: clientUsers } = await adminSupabase
      .from("users")
      .select("email")
      .eq("client_id", body.clientId)
      .eq("role", "client");

    const recipients = Array.from(
      new Set([client.contact_email, ...(clientUsers || []).map((clientUser) => clientUser.email)].filter(Boolean)),
    );

    if (recipients.length > 0) {
      const resendEnv = getResendEnv();
      const resend = new Resend(resendEnv.apiKey);

      await resend.emails.send({
        from: resendEnv.from,
        subject: `Document request from Brindavan Accounts for ${client.company_name}`,
        text: [
          `Brindavan Accounts has requested a new document upload for ${client.company_name}.`,
          `Category: ${body.category}`,
          normalizedDueDate ? `Due date: ${normalizedDueDate}` : null,
          normalizedMessage ? `Message: ${normalizedMessage}` : null,
          "Please sign in to the portal to upload the requested file.",
        ]
          .filter(Boolean)
          .join("\n"),
        to: recipients,
      });
    }
  } catch (emailError) {
    console.error("Document request notification failed", emailError);
  }

  return Response.json({
    requestId: insertedRequest.id,
    success: true,
  });
}
