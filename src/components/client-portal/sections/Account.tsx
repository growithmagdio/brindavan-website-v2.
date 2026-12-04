"use client";

import { useState } from "react";
import { DEMO_CLIENT } from "@/data/portal";
import { PIcon } from "../icons";
import { Badge, Panel, SectionHeader, btn, useToast } from "../ui";

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-[#6747B3]" : "bg-[#DDD3EC]"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export function Account() {
  const toast = useToast();
  const [mfa, setMfa] = useState(true);
  const [prefs, setPrefs] = useState({ docs: true, deadlines: true, tickets: true, digest: false });

  return (
    <div className="space-y-5">
      <SectionHeader eyebrow="Settings" title="Account & Security">
        Your login, two-factor protection and the emails you get from the portal.
      </SectionHeader>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel className="p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold">Profile</h2>
          <dl className="mt-4 space-y-3 text-[14px]">
            {[
              ["Name", DEMO_CLIENT.contact],
              ["Email", DEMO_CLIENT.email],
              ["Company", DEMO_CLIENT.company],
              ["Role", "Client (director)"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-[#F1ECF7] pb-3 last:border-0">
                <dt className="text-[#9D93B0]">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold">Security</h2>
          <ul className="mt-4 space-y-4">
            <li className="flex items-start gap-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[#F1EAFD] text-[#6747B3]">
                <PIcon name="shield" size={18} />
              </span>
              <span className="flex-1">
                <span className="flex items-center gap-2 text-[14px] font-semibold">
                  Two-factor authentication {mfa ? <Badge tone="green">On</Badge> : <Badge tone="red">Off</Badge>}
                </span>
                <span className="mt-0.5 block text-[13px] leading-[1.5] text-[#64567A]">A 6-digit code from an authenticator app is needed at every sign-in.</span>
              </span>
              <Toggle
                on={mfa}
                label="Two-factor authentication"
                onChange={(v) => {
                  setMfa(v);
                  toast(v ? "Two-factor turned on (demo)." : "Demo: staff accounts can't turn two-factor off. Clients are warned before they do.");
                }}
              />
            </li>
            <li className="flex items-start gap-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[#F1EAFD] text-[#6747B3]">
                <PIcon name="mail" size={18} />
              </span>
              <span className="flex-1">
                <span className="block text-[14px] font-semibold">Sign-in method</span>
                <span className="mt-0.5 block text-[13px] leading-[1.5] text-[#64567A]">Secure one-time email link. No password to remember or leak.</span>
              </span>
            </li>
            <li className="flex items-start gap-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[#F1EAFD] text-[#6747B3]">
                <PIcon name="clock" size={18} />
              </span>
              <span className="flex-1">
                <span className="block text-[14px] font-semibold">Active sessions</span>
                <span className="mt-0.5 block text-[13px] leading-[1.5] text-[#64567A]">This browser · Singapore · now</span>
              </span>
              <button type="button" className={btn.ghost} onClick={() => toast("Demo: this signs you out on every other device.")}>
                Sign out others
              </button>
            </li>
          </ul>
        </Panel>
      </div>

      <Panel className="p-5 sm:p-6">
        <h2 className="text-[17px] font-semibold">Email notifications</h2>
        <p className="mt-1 text-[13.5px] text-[#64567A]">Emails never contain file names or attachments. They only tell you to sign in.</p>
        <ul className="mt-4 divide-y divide-[#F1ECF7]">
          {(
            [
              ["docs", "New documents shared with you"],
              ["deadlines", "Deadline reminders (30, 14 and 7 days before)"],
              ["tickets", "Replies to your tickets"],
              ["digest", "Monthly summary"],
            ] as const
          ).map(([k, label]) => (
            <li key={k} className="flex items-center justify-between gap-4 py-3.5 text-[14px] font-medium">
              {label}
              <Toggle on={prefs[k]} label={label} onChange={(v) => setPrefs({ ...prefs, [k]: v })} />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
