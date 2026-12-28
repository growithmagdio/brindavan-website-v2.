import "server-only";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

/** The "set your password" email used for first invites and for "Forgot password". */
export function passwordEmail(opts: { email: string; link: string; company?: string; firstInvite: boolean }) {
  const subject = opts.firstInvite ? "Your Brindavan client portal: set your password" : "Reset your Brindavan client portal password";
  const intro = opts.firstInvite
    ? `Brindavan Accounts has set up secure client portal access for ${opts.email}${opts.company ? ` (${opts.company})` : ""}. In the portal you can view your company documents and send files to us.`
    : `We received a request to reset the client portal password for ${opts.email}.`;
  const text = [
    "Hello,",
    "",
    intro,
    "",
    "Choose your password here (the link works once and expires in about an hour):",
    opts.link,
    "",
    "If you did not expect this email, you can ignore it. Your documents stay private.",
    "",
    "Thank you,",
    "Brindavan Accounts",
    "contact@brindavanaccounts.com",
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#f6f3fb;font-family:Arial,Helvetica,sans-serif;color:#22113d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:32px">
<tr><td style="font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#6747b3;font-weight:bold">Brindavan Accounts</td></tr>
<tr><td style="padding-top:16px;font-size:16px;line-height:24px">Hello,</td></tr>
<tr><td style="padding-top:12px;font-size:16px;line-height:24px">${esc(intro)}</td></tr>
<tr><td style="padding:28px 0"><a href="${esc(opts.link)}" style="background:#6747b3;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:10px;display:inline-block">Set my portal password</a></td></tr>
<tr><td style="font-size:13px;line-height:20px;color:#64567a">The link works once and expires in about an hour. If the button does not work, copy this address into your browser:<br><span style="word-break:break-all">${esc(opts.link)}</span></td></tr>
<tr><td style="padding-top:20px;font-size:13px;line-height:20px;color:#64567a">If you did not expect this email, you can ignore it. Your documents stay private.</td></tr>
<tr><td style="padding-top:24px;font-size:14px;line-height:22px">Thank you,<br>Brindavan Accounts<br><a href="mailto:contact@brindavanaccounts.com" style="color:#6747b3">contact@brindavanaccounts.com</a></td></tr>
</table></td></tr></table></body></html>`;
  return { subject, text, html };
}
