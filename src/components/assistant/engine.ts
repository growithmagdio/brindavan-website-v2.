// Scripted demo brain for the Brindavan assistant. It answers from the site's own FAQ data and
// runs two guided flows (book a consultation, leave your details). When the client approves,
// the same widget switches to Voiceflow (see VoiceflowLoader) and this file is no longer used.
import { FAQ_ITEMS } from "@/data/resources";
import { CONTACT_PAGE_DETAILS } from "@/lib/contact";

export type Chip = { label: string; action: string };
export type BookingData = { service?: string; mode?: string; date?: string; time?: string; name?: string; email?: string; phone?: string };
export type LeadData = { name?: string; company?: string; email?: string; phone?: string; service?: string; message?: string };
export type Msg = {
  id: number;
  from: "bot" | "user";
  text?: string;
  chips?: Chip[];
  card?: { kind: "booking"; data: BookingData } | { kind: "lead"; data: LeadData };
};

export const SERVICES = ["Company incorporation", "Accounting & bookkeeping", "Tax & GST", "Corporate secretarial", "Payroll", "Something else"];
export const MEETING_MODES = ["Video call", "Phone call", "Office visit"];
export const TIMES = ["10:00 am", "11:30 am", "2:00 pm", "3:30 pm", "5:00 pm"];

export const MAIN_CHIPS: Chip[] = [
  { label: "📅 Book a consultation", action: "flow:booking" },
  { label: "✍️ Get a quote", action: "flow:lead" },
  { label: "💬 Talk to a person", action: "handoff" },
];

export const PORTAL_CHIPS: Chip[] = [
  { label: "How do I upload files?", action: "say:How do I upload documents?" },
  { label: "Where are my documents?", action: "say:Where can I find my company documents?" },
  { label: "My filing dates", action: "say:When are my filing deadlines?" },
];

export function nextWeekdays(count = 6) {
  const out: { label: string; value: string }[] = [];
  const fmt = new Intl.DateTimeFormat("en-SG", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Singapore" });
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  while (out.length < count) {
    const wd = new Intl.DateTimeFormat("en-SG", { weekday: "short", timeZone: "Asia/Singapore" }).format(d);
    if (wd !== "Sat" && wd !== "Sun") out.push({ label: fmt.format(d), value: fmt.format(d) });
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

const STOP = new Set(
  "a an the and or of to in on for with is are be do does can i my me we our you your it this that what how when where who why which there their about from as at by if any have has get".split(" "),
);
const tokens = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => w.replace(/(ing|es|s)$/, ""));

export function matchFaq(text: string) {
  const q = new Set(tokens(text));
  if (!q.size) return null;
  let best: { score: number; item: (typeof FAQ_ITEMS)[number] } | null = null;
  for (const item of FAQ_ITEMS) {
    const qt = tokens(item.question);
    const at = tokens(item.answer);
    let score = 0;
    for (const w of q) {
      if (qt.includes(w)) score += 3;
      else if (at.includes(w)) score += 1;
    }
    score = score / Math.sqrt(qt.length + 4);
    if (!best || score > best.score) best = { score, item };
  }
  return best && best.score >= 0.9 ? best.item : null;
}

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

export type Reply = { text: string; chips?: Chip[]; start?: "booking" | "lead"; nav?: string };

export function respond(raw: string, onPortal: boolean): Reply {
  const t = raw.toLowerCase();

  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t.trim()))
    return { text: "Hello! 👋 I can answer questions about our services, book a consultation with an accountant, or take your details for a quote.", chips: onPortal ? [...PORTAL_CHIPS, MAIN_CHIPS[0]] : MAIN_CHIPS };

  if (has(t, ["book", "appointment", "meeting", "consult", "schedule", "call back", "callback"])) return { text: "Happy to set that up.", start: "booking" };

  if (has(t, ["price", "pricing", "cost", "fee", "charge", "how much", "quote", "package"]))
    return {
      text: "Fees depend on what your company needs, so we send a written quote after a free consultation. Shall I take your details so an accountant can prepare one?",
      chips: [
        { label: "Yes, get a quote", action: "flow:lead" },
        { label: "Book a consultation", action: "flow:booking" },
      ],
    };

  if (has(t, ["human", "person", "agent", "someone", "whatsapp", "speak", "talk to"])) return handoff();

  if (has(t, ["address", "office", "located", "location", "where are you", "visit"]))
    return {
      text: `Our office is at ${CONTACT_PAGE_DETAILS.addressLines.join(", ")}. You can call ${CONTACT_PAGE_DETAILS.officePhone} or WhatsApp ${CONTACT_PAGE_DETAILS.whatsappPhone}.`,
      chips: [{ label: "Book an office visit", action: "flow:booking" }],
    };

  if (onPortal || has(t, ["portal", "upload", "login", "log in", "sign in", "password"])) {
    if (has(t, ["upload", "send document", "submit", "dropbox"]))
      return {
        text: "Open Send Documents and drag your files in, or click to choose them (PDF, Word, Excel, CSV, images or ZIP, up to 100 MB each). They go straight into your company's Client Uploads folder for the Brindavan team.",
        chips: [{ label: "Go to Send Documents", action: "nav:uploads" }],
        nav: undefined,
      };
    if (has(t, ["where", "find", "document", "file", "folder", "statement", "certificate", "acra", "xbrl"]))
      return {
        text: "Everything Brindavan keeps for your company is in Company Files, in the same folders as before (ACRA filings, bank statements, agreements, tax and more). Open a folder and click Download on any file.",
        chips: [{ label: "Open Company Files", action: "nav:files" }],
      };
    if (has(t, ["deadline", "due", "date", "eci", "form c", "annual return", "agm", "gst"]))
      return {
        text: "Your filing dates depend on your financial year end. Our Compliance Dates page lists the main deadlines, and your accountant can confirm the exact dates for your company.",
        chips: [{ label: "See compliance dates", action: "nav:compliance" }],
      };
    if (has(t, ["login", "log in", "sign in", "password", "access", "link"]))
      return {
        text: "Sign in with the email Brindavan registered for you and your password. Forgot it? Click \"Forgot password\" on the sign-in page and we'll email you a link to set a new one. If the email doesn't arrive in a few minutes, check spam or ask your accountant to re-send your invite.",
      };
  }

  const faq = matchFaq(raw);
  if (faq) return { text: faq.answer, chips: [{ label: "Book a consultation", action: "flow:booking" }, { label: "Ask something else", action: "focus" }] };

  return {
    text: "I'm not certain about that one, and I'd rather not guess. An accountant can answer it properly.",
    chips: [{ label: "Book a consultation", action: "flow:booking" }, { label: "Leave my details", action: "flow:lead" }, { label: "WhatsApp us", action: "link:whatsapp" }],
  };
}

export function handoff(): Reply {
  return {
    text: `You can reach the team on WhatsApp (${CONTACT_PAGE_DETAILS.whatsappPhone}), call ${CONTACT_PAGE_DETAILS.officePhone}, or email ${CONTACT_PAGE_DETAILS.email}. Or I can book a time for you.`,
    chips: [{ label: "WhatsApp us", action: "link:whatsapp" }, { label: "Book a consultation", action: "flow:booking" }],
  };
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
