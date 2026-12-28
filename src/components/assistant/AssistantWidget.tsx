"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { FAQ_ITEMS } from "@/data/resources";
import { DEMO_CLIENT } from "@/data/portal";
import { CONTACT_PAGE_DETAILS } from "@/lib/contact";
import { PIcon } from "@/components/client-portal/icons";
import {
  EMAIL_RE,
  MAIN_CHIPS,
  MEETING_MODES,
  PORTAL_CHIPS,
  SERVICES,
  TIMES,
  handoff,
  nextWeekdays,
  respond,
  type BookingData,
  type Chip,
  type LeadData,
  type Msg,
} from "./engine";
import { VoiceflowLoader } from "./VoiceflowLoader";

const NAME = "Vani";
const AVATAR = "/media/portal/assistant-128.webp";

type Flow =
  | { kind: "booking"; step: "service" | "mode" | "date" | "time" | "name" | "email" | "phone" | "confirm"; data: BookingData }
  | { kind: "lead"; step: "name" | "company" | "email" | "phone" | "service" | "message" | "confirm"; data: LeadData }
  | null;

type Tab = "home" | "chat" | "faq";

export function Assistant() {
  const pathname = usePathname();
  if (pathname?.startsWith("/auth")) return null;
  if (process.env.NEXT_PUBLIC_CHAT_PROVIDER === "voiceflow" && process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID) {
    return <VoiceflowLoader projectId={process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID} />;
  }
  // Remounting per area makes Vani pop again when moving between the website, the sign-in pages and the portal.
  const area = !pathname?.startsWith("/portal") ? "site" : pathname === "/portal/login" || pathname === "/portal/reset-password" ? "login" : "portal";
  return <AssistantWidget key={area} onPortal={area !== "site"} portalDemo={pathname === "/portal/demo"} />;
}

function AssistantWidget({ onPortal, portalDemo }: { onPortal: boolean; portalDemo: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [flow, setFlow] = useState<Flow>(null);
  const [greet, setGreet] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const idRef = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const flowRef = useRef<Flow>(null);
  // The greeting pops once per page load (and per area); closing it or opening the chat stops it for this page.
  const greetDone = useRef(false);

  const add = useCallback((m: Omit<Msg, "id">) => setMsgs((all) => [...all, { ...m, id: ++idRef.current }]), []);
  const bot = useCallback(
    (m: Omit<Msg, "id" | "from">, delay = 650) => {
      setTyping(true);
      window.setTimeout(() => {
        setTyping(false);
        add({ from: "bot", ...m });
      }, delay);
    },
    [add],
  );

  // Greeting bubble pops 2.5 s after the page loads.
  useEffect(() => {
    if (open) {
      greetDone.current = true;
      return;
    }
    if (greetDone.current) return;
    const t = window.setTimeout(() => {
      greetDone.current = true;
      setGreet(true);
    }, 2500);
    return () => window.clearTimeout(t);
  }, [open]);

  const dismissGreet = useCallback(() => {
    greetDone.current = true;
    setGreet(false);
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, tab]);

  const startConversation = useCallback(() => {
    if (msgs.length === 0) {
      bot(
        {
          text: onPortal
            ? `Hi${portalDemo ? ` ${DEMO_CLIENT.contact.split(" ")[0]}` : ""}! I'm ${NAME}, Brindavan's assistant. I can help with the portal, answer questions, or book a call with your accountant.`
            : `Hi! I'm ${NAME}, Brindavan's assistant. Ask me about our accounting, tax and compliance services, or let me book a free consultation for you.`,
          chips: onPortal ? [...PORTAL_CHIPS, MAIN_CHIPS[0]] : MAIN_CHIPS,
        },
        400,
      );
    }
  }, [bot, msgs.length, onPortal, portalDemo]);

  // ---------- flows ----------
  const ask = useCallback(
    (f: NonNullable<Flow>) => {
      flowRef.current = f;
      setFlow(f);
      if (f.kind === "booking") {
        const d = f.data;
        switch (f.step) {
          case "service":
            return bot({ text: "What would you like to discuss?", chips: SERVICES.map((s) => ({ label: s, action: `pick:${s}` })) });
          case "mode":
            return bot({ text: "How would you like to meet?", chips: MEETING_MODES.map((s) => ({ label: s, action: `pick:${s}` })) });
          case "date":
            return bot({ text: "Pick a day that suits you.", chips: nextWeekdays().map((s) => ({ label: s.label, action: `pick:${s.value}` })) });
          case "time":
            return bot({ text: `Available times on ${d.date} (Singapore time):`, chips: TIMES.map((s) => ({ label: s, action: `pick:${s}` })) });
          case "name":
            return bot({ text: "What's your name?" });
          case "email":
            return bot({ text: `Thanks${d.name ? `, ${d.name.split(" ")[0]}` : ""}. Which email should we send the confirmation to?` });
          case "phone":
            return bot({ text: "And a phone number, in case we need to reach you? (optional)", chips: [{ label: "Skip", action: "pick:" }] });
          case "confirm":
            return bot({
              text: "Here's your booking. Shall I confirm it?",
              card: { kind: "booking", data: d },
              chips: [
                { label: "✅ Confirm booking", action: "confirm" },
                { label: "Change", action: "restart" },
              ],
            });
        }
      } else {
        const d = f.data;
        switch (f.step) {
          case "name":
            return bot({ text: "Great, let's get you a quote. What's your name?" });
          case "company":
            return bot({ text: "What's your company name? (or skip if you're not incorporated yet)", chips: [{ label: "Not incorporated yet", action: "pick:Not incorporated yet" }] });
          case "email":
            return bot({ text: "Your email address?" });
          case "phone":
            return bot({ text: "A phone or WhatsApp number? (optional)", chips: [{ label: "Skip", action: "pick:" }] });
          case "service":
            return bot({ text: "Which service are you interested in?", chips: SERVICES.map((s) => ({ label: s, action: `pick:${s}` })) });
          case "message":
            return bot({ text: "Anything we should know? For example your industry, number of transactions or deadlines. (optional)", chips: [{ label: "Skip", action: "pick:" }] });
          case "confirm":
            return bot({
              text: `Thanks${d.name ? `, ${d.name.split(" ")[0]}` : ""}. Please check your details:`,
              card: { kind: "lead", data: d },
              chips: [
                { label: "✅ Send to Brindavan", action: "confirm" },
                { label: "Start again", action: "restart" },
              ],
            });
        }
      }
    },
    [bot],
  );

  const startFlow = useCallback(
    (kind: "booking" | "lead") => {
      setTab("chat");
      if (kind === "booking") {
        const data: BookingData = portalDemo ? { name: DEMO_CLIENT.contact, email: DEMO_CLIENT.email } : {};
        ask({ kind: "booking", step: "service", data });
      } else {
        ask({ kind: "lead", step: "name", data: {} });
      }
    },
    [ask, portalDemo],
  );

  const advance = useCallback(
    (value: string) => {
      const f = flowRef.current;
      if (!f) return;
      if (f.kind === "booking") {
        const d = { ...f.data };
        const order: (typeof f.step)[] = ["service", "mode", "date", "time", "name", "email", "phone", "confirm"];
        if (f.step === "email" && !EMAIL_RE.test(value)) return bot({ text: "That email doesn't look right. Could you check it?" });
        if (f.step !== "confirm") (d as Record<string, string>)[f.step] = value;
        let i = order.indexOf(f.step) + 1;
        while ((order[i] === "name" && d.name) || (order[i] === "email" && d.email)) i++; // skip known details (portal)
        ask({ kind: "booking", step: order[i], data: d });
      } else {
        const d = { ...f.data };
        const order: (typeof f.step)[] = ["name", "company", "email", "phone", "service", "message", "confirm"];
        if (f.step === "email" && !EMAIL_RE.test(value)) return bot({ text: "That email doesn't look right. Could you check it?" });
        if (f.step === "name" && value.trim().length < 2) return bot({ text: "Could you share your full name?" });
        if (f.step !== "confirm") (d as Record<string, string>)[f.step] = value;
        ask({ kind: "lead", step: order[order.indexOf(f.step) + 1], data: d });
      }
    },
    [ask, bot],
  );

  const runAction = useCallback(
    (action: string, label?: string) => {
      if (label && !action.startsWith("say:")) add({ from: "user", text: label });
      if (action === "flow:booking") return startFlow("booking");
      if (action === "flow:lead") return startFlow("lead");
      if (action === "handoff") return bot(handoff());
      if (action === "focus") return inputRef.current?.focus();
      if (action === "link:whatsapp") {
        window.open(CONTACT_PAGE_DETAILS.whatsappHref, "_blank", "noopener");
        return;
      }
      if (action.startsWith("nav:")) {
        const id = action.slice(4);
        const path = window.location.pathname;
        if (path === "/portal/demo") window.location.hash = id;
        else if (id === "compliance") router.push("/resources/compliance-dates");
        else if (path === "/portal") window.location.hash = id;
        else if (path === "/portal/admin") window.location.hash = id === "files" ? "companies" : "clients";
        else router.push(`/portal/demo#${id}`);
        return bot({ text: "Opened it for you. Anything else?" }, 400);
      }
      if (action.startsWith("say:")) return handleText(action.slice(4));
      if (action.startsWith("pick:")) return advance(action.slice(5));
      if (action === "restart") {
        const f = flowRef.current;
        return f ? startFlow(f.kind) : undefined;
      }
      if (action === "confirm") {
        const f = flowRef.current;
        flowRef.current = null;
        setFlow(null);
        if (f?.kind === "booking")
          return bot({
            text: `🎉 You're booked for ${f.data.date} at ${f.data.time} (${f.data.mode?.toLowerCase()}). A confirmation with the meeting details goes to ${f.data.email}.`,
            chips: [{ label: "Ask a question", action: "focus" }],
          });
        if (f?.kind === "lead")
          return bot({
            text: "✅ Sent. An accountant will contact you within one business day with next steps and a quote.",
            chips: [{ label: "Book a consultation too", action: "flow:booking" }],
          });
      }
    },
    // handleText is defined below and stable enough for this demo
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [add, advance, bot, router, startFlow],
  );

  function handleText(text: string) {
    const value = text.trim();
    if (!value) return;
    add({ from: "user", text: value });
    if (flowRef.current && flowRef.current.step !== "confirm") return advance(value);
    const r = respond(value, onPortal);
    if (r.start) {
      bot({ text: r.text }, 450);
      return window.setTimeout(() => startFlow(r.start!), 500);
    }
    bot({ text: r.text, chips: r.chips }, 700 + Math.min(900, r.text.length * 4));
  }

  // External triggers: portal buttons dispatch "brindavan-assistant".
  useEffect(() => {
    const onOpen = (e: Event) => {
      const flowName = (e as CustomEvent<{ flow?: "support" | "booking" | "lead" }>).detail?.flow;
      setOpen(true);
      dismissGreet();
      if (flowName === "booking" || flowName === "lead") startFlow(flowName);
      else {
        setTab("chat");
        startConversation();
      }
    };
    window.addEventListener("brindavan-assistant", onOpen);
    return () => window.removeEventListener("brindavan-assistant", onOpen);
  }, [dismissGreet, startConversation, startFlow]);

  const expectsText = !flow || ["name", "email", "phone", "company", "message"].includes(flow.step);
  const placeholder = flow
    ? ({ name: "Your full name", email: "you@company.com", phone: "+65 …", company: "Company name", message: "Type a short note" } as Record<string, string>)[flow.step] ?? "Choose an option above"
    : "Ask me anything…";

  const lastChips = msgs.length && msgs[msgs.length - 1].from === "bot" ? msgs[msgs.length - 1].chips : undefined;

  return (
    <div className="vani-root fixed bottom-4 right-4 z-[1080] flex flex-col items-end gap-3 font-sans sm:bottom-5 sm:right-5">
      {open && (
        <section
          role="dialog"
          aria-label={`${NAME}, Brindavan assistant`}
          className="vani-panel cp-pop flex w-[min(392px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_30px_80px_-24px_rgba(34,17,61,0.55)] ring-1 ring-[#EEE6F8]"
          style={{ height: "min(640px, calc(100dvh - 112px))" }}
        >
          {tab === "home" && (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#22113D] via-[#5A3BA8] to-[#B04FC4] px-6 pb-16 pt-6 text-white">
                <span aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D060D0]/40 blur-2xl" />
                <div className="relative flex items-start justify-between">
                  <Image src={AVATAR} alt="" width={56} height={56} className="h-14 w-14 drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]" />
                  <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full bg-white/15 transition hover:bg-white/25" aria-label="Close chat">
                    <PIcon name="close" size={17} />
                  </button>
                </div>
                <p className="relative mt-5 text-[26px] font-semibold leading-tight">Hi there 👋</p>
                <p className="relative text-[26px] font-semibold leading-tight text-white/75">How can we help you today?</p>
              </div>
              <div className="relative -mt-10 shrink-0 space-y-3 px-4 pb-4">
                <button
                  type="button"
                  onClick={() => {
                    setTab("chat");
                    startConversation();
                    window.setTimeout(() => inputRef.current?.focus(), 50);
                  }}
                  className="relative flex w-full items-center justify-between rounded-[18px] bg-white p-4 text-left shadow-[0_14px_30px_-18px_rgba(34,17,61,0.45)] ring-1 ring-[#EEE6F8] transition hover:ring-[#7858C0]"
                >
                  <span>
                    <span className="block text-[15px] font-semibold text-[#22113D]">Ask a question</span>
                    <span className="block text-[13px] text-[#64567A]">{NAME} replies instantly, any time</span>
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#6747B3] text-white">
                    <PIcon name="send" size={16} />
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => startFlow("booking")} className="rounded-[18px] bg-[#F4EEFC] p-4 text-left ring-1 ring-[#EADFF8] transition hover:ring-[#7858C0]">
                    <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-white text-[#6747B3]">
                      <PIcon name="calendar" size={18} />
                    </span>
                    <span className="mt-3 block text-[14px] font-semibold text-[#22113D]">Book a consultation</span>
                    <span className="block text-[12px] text-[#64567A]">Free · 30 minutes</span>
                  </button>
                  <button type="button" onClick={() => startFlow("lead")} className="rounded-[18px] bg-[#FBEAF8] p-4 text-left ring-1 ring-[#F3D7EF] transition hover:ring-[#D060D0]">
                    <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-white text-[#B04FC4]">
                      <PIcon name="sparkle" size={18} />
                    </span>
                    <span className="mt-3 block text-[14px] font-semibold text-[#22113D]">Get a quote</span>
                    <span className="block text-[12px] text-[#64567A]">Reply in 1 business day</span>
                  </button>
                </div>

                {msgs.length > 1 && (
                  <button type="button" onClick={() => setTab("chat")} className="flex w-full items-center gap-3 rounded-[18px] bg-white p-3.5 text-left ring-1 ring-[#EEE6F8] hover:ring-[#7858C0]">
                    <Image src={AVATAR} alt="" width={36} height={36} className="h-9 w-9" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold">Continue conversation</span>
                      <span className="block truncate text-[12.5px] text-[#64567A]">{[...msgs].reverse().find((m) => m.from === "bot")?.text}</span>
                    </span>
                  </button>
                )}

                <div className="rounded-[18px] bg-white p-4 ring-1 ring-[#EEE6F8]">
                  <p className="text-[13px] font-semibold text-[#9D93B0]">{onPortal ? "Portal help" : "Popular questions"}</p>
                  <ul className="mt-2 space-y-1">
                    {(onPortal ? PORTAL_CHIPS.map((c) => c.action.slice(4)) : FAQ_ITEMS.slice(0, 4).map((f) => f.question)).map((q) => (
                      <li key={q}>
                        <button
                          type="button"
                          onClick={() => {
                            setTab("chat");
                            if (msgs.length === 0) startConversation();
                            window.setTimeout(() => handleText(q), msgs.length === 0 ? 900 : 0);
                          }}
                          className="flex w-full items-center justify-between gap-3 rounded-[10px] px-2 py-2 text-left text-[13.5px] font-medium text-[#22113D] hover:bg-[#F8F4FD]"
                        >
                          {q}
                          <PIcon name="chevron" size={15} className="shrink-0 text-[#9D93B0]" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-2">
                  <a href={CONTACT_PAGE_DETAILS.whatsappHref} target="_blank" rel="noreferrer" className="flex flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-white py-2.5 text-[13px] font-semibold text-[#22113D] ring-1 ring-[#EEE6F8] hover:ring-[#7858C0]">
                    <PIcon name="whatsapp" size={16} /> WhatsApp
                  </a>
                  <a href={`tel:${CONTACT_PAGE_DETAILS.officePhone.replace(/\s/g, "")}`} className="flex flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-white py-2.5 text-[13px] font-semibold text-[#22113D] ring-1 ring-[#EEE6F8] hover:ring-[#7858C0]">
                    <PIcon name="phone" size={15} /> Call
                  </a>
                  <a href={`mailto:${CONTACT_PAGE_DETAILS.email}`} className="flex flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-white py-2.5 text-[13px] font-semibold text-[#22113D] ring-1 ring-[#EEE6F8] hover:ring-[#7858C0]">
                    <PIcon name="mail" size={15} /> Email
                  </a>
                </div>
              </div>
            </div>
          )}

          {tab === "chat" && (
            <>
              <header className="flex items-center gap-3 border-b border-[#F1ECF7] px-3 py-3">
                <button type="button" onClick={() => setTab("home")} className="grid h-9 w-9 place-items-center rounded-full text-[#64567A] hover:bg-[#F4EEFC]" aria-label="Back">
                  <PIcon name="arrowLeft" size={18} />
                </button>
                <Image src={AVATAR} alt="" width={40} height={40} className="h-10 w-10" />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold leading-tight text-[#22113D]">{NAME}</p>
                  <p className="flex items-center gap-1.5 text-[12px] text-[#64567A]">
                    <span className="h-2 w-2 rounded-full bg-[#2FBF71]" /> Brindavan assistant · online
                  </p>
                </div>
                <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full text-[#64567A] hover:bg-[#F4EEFC]" aria-label="Close chat">
                  <PIcon name="close" size={17} />
                </button>
              </header>
              <div ref={scroller} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#FBF9FE] px-3.5 py-4" aria-live="polite">
                {msgs.map((m) => (
                  <div key={m.id} className={`cp-enter flex ${m.from === "user" ? "justify-end" : "items-end justify-start gap-2"}`}>
                    {m.from === "bot" && <Image src={AVATAR} alt="" width={26} height={26} className="mb-0.5 h-[26px] w-[26px] shrink-0" />}
                    <div className="max-w-[82%]">
                      {m.text && (
                        <p
                          className={`whitespace-pre-line rounded-[18px] px-3.5 py-2.5 text-[14px] leading-[1.5] ${
                            m.from === "user" ? "rounded-br-[6px] bg-[#6747B3] text-white" : "rounded-bl-[6px] bg-white text-[#22113D] ring-1 ring-[#EEE6F8]"
                          }`}
                        >
                          {m.text}
                        </p>
                      )}
                      {m.card && <SummaryCard card={m.card} />}
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="flex items-end gap-2">
                    <Image src={AVATAR} alt="" width={26} height={26} className="h-[26px] w-[26px]" />
                    <span className="vani-typing flex gap-1 rounded-[18px] rounded-bl-[6px] bg-white px-3.5 py-3 ring-1 ring-[#EEE6F8]" aria-label={`${NAME} is typing`}>
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                )}
                {!typing && lastChips && lastChips.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pl-[34px]">
                    {lastChips.map((c: Chip) => (
                      <button
                        key={c.label + c.action}
                        type="button"
                        onClick={() => runAction(c.action, c.action === "focus" ? undefined : c.label)}
                        className="rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold text-[#5A3BA8] ring-1 ring-[#DCCDF2] transition hover:bg-[#6747B3] hover:text-white hover:ring-[#6747B3]"
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <form
                className="flex items-center gap-2 border-t border-[#F1ECF7] p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!expectsText) return;
                  handleText(input);
                  setInput("");
                }}
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={!expectsText}
                  placeholder={placeholder}
                  type={flow?.step === "email" ? "email" : flow?.step === "phone" ? "tel" : "text"}
                  aria-label="Message"
                  className="min-w-0 flex-1 rounded-full bg-[#F6F2FC] px-4 py-2.5 text-[14px] text-[#22113D] placeholder:text-[#9D93B0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7858C0] disabled:opacity-60"
                />
                <button type="submit" disabled={!expectsText || !input.trim()} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#6747B3] text-white transition hover:bg-[#7858C0] disabled:opacity-40" aria-label="Send">
                  <PIcon name="send" size={17} />
                </button>
              </form>
            </>
          )}

          {tab === "faq" && (
            <div className="flex min-h-0 flex-1 flex-col">
              <header className="flex items-center justify-between border-b border-[#F1ECF7] px-5 py-4">
                <p className="text-[17px] font-semibold text-[#22113D]">Frequently asked</p>
                <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full text-[#64567A] hover:bg-[#F4EEFC]" aria-label="Close chat">
                  <PIcon name="close" size={17} />
                </button>
              </header>
              <ul className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
                {FAQ_ITEMS.slice(0, 10).map((f, i) => (
                  <li key={f.question} className="border-b border-[#F1ECF7] last:border-0">
                    <button type="button" onClick={() => setFaqOpen(faqOpen === i ? null : i)} aria-expanded={faqOpen === i} className="flex w-full items-center justify-between gap-3 px-2 py-3 text-left text-[14px] font-semibold text-[#22113D]">
                      {f.question}
                      <PIcon name="plus" size={16} className={`shrink-0 text-[#7858C0] transition ${faqOpen === i ? "rotate-45" : ""}`} />
                    </button>
                    {faqOpen === i && <p className="cp-enter px-2 pb-3 text-[13.5px] leading-[1.6] text-[#64567A]">{f.answer}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <nav className="grid grid-cols-3 border-t border-[#F1ECF7] bg-white px-2 pb-2 pt-1.5" aria-label="Assistant sections">
            {(
              [
                ["home", "Home", "home"],
                ["chat", "Chat", "chat"],
                ["faq", "FAQ", "list"],
              ] as const
            ).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  if (id === "chat") startConversation();
                }}
                className={`flex flex-col items-center gap-0.5 rounded-[12px] py-1.5 text-[11.5px] font-semibold transition ${tab === id ? "text-[#6747B3]" : "text-[#9D93B0] hover:text-[#6747B3]"}`}
              >
                <PIcon name={icon} size={19} />
                {label}
              </button>
            ))}
          </nav>
          <p className="bg-white pb-2 text-center text-[10.5px] text-[#B2A9C2]">Preview · bookings and enquiries are not sent yet</p>
        </section>
      )}

      {greet && !open && (
        <div className="vani-bubble relative max-w-[260px] rounded-[18px] rounded-br-[6px] bg-white p-3.5 pr-8 shadow-[0_18px_40px_-16px_rgba(34,17,61,0.45)] ring-1 ring-[#EEE6F8]">
          <button type="button" onClick={dismissGreet} className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full text-[#9D93B0] hover:bg-[#F4EEFC]" aria-label="Dismiss">
            <PIcon name="close" size={13} />
          </button>
          <button
            type="button"
            className="text-left"
            onClick={() => {
              setOpen(true);
              setTab("home");
              dismissGreet();
            }}
          >
            <strong className="block text-[14px] text-[#22113D]">Hi, I&apos;m {NAME} 👋</strong>
            <span className="mt-0.5 block text-[13px] leading-[1.45] text-[#64567A]">
              {onPortal ? "Need help with the portal or a filing? Ask me." : "Questions about accounting, tax or incorporation? I can help, or book you a free call."}
            </span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          dismissGreet();
        }}
        aria-expanded={open}
        aria-label={open ? "Close chat" : `Chat with ${NAME}`}
        className="vani-trigger vani-pop-in group relative grid h-[64px] w-[64px] place-items-center rounded-full bg-gradient-to-br from-[#7858C0] to-[#D060D0] p-[3px] shadow-[0_16px_34px_-10px_rgba(120,88,192,0.75)] transition duration-500 hover:-translate-y-0.5 hover:scale-105"
      >
        <span className="grid h-full w-full place-items-center rounded-full bg-[#F7F2FD]">
          {open ? <PIcon name="close" size={22} className="text-[#6747B3]" /> : <Image src={AVATAR} alt="" width={50} height={50} className="h-[50px] w-[50px] transition duration-500 group-hover:rotate-[-8deg]" />}
        </span>
        {!open && <span className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-white bg-[#2FBF71]" />}
        {!open && greet && <span aria-hidden className="vani-ring pointer-events-none absolute inset-0 rounded-full" />}
      </button>
    </div>
  );
}

function SummaryCard({ card }: { card: NonNullable<Msg["card"]> }) {
  const rows =
    card.kind === "booking"
      ? [
          ["Topic", card.data.service],
          ["Meeting", card.data.mode],
          ["When", card.data.date && card.data.time ? `${card.data.date}, ${card.data.time}` : undefined],
          ["Name", card.data.name],
          ["Email", card.data.email],
          ["Phone", card.data.phone || "-"],
        ]
      : [
          ["Name", card.data.name],
          ["Company", card.data.company],
          ["Email", card.data.email],
          ["Phone", card.data.phone || "-"],
          ["Service", card.data.service],
          ["Note", card.data.message || "-"],
        ];
  return (
    <div className="mt-2 overflow-hidden rounded-[16px] bg-white ring-1 ring-[#EEE6F8]">
      <p className="bg-gradient-to-r from-[#6747B3] to-[#B04FC4] px-3.5 py-2 text-[12.5px] font-semibold text-white">{card.kind === "booking" ? "📅 Consultation" : "✍️ Quote request"}</p>
      <dl className="divide-y divide-[#F1ECF7] px-3.5 text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 py-1.5">
            <dt className="text-[#9D93B0]">{k}</dt>
            <dd className="truncate text-right font-semibold text-[#22113D]">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
