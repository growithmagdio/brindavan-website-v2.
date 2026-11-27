"use client";

import { useState } from "react";
import { BRAND } from "@/lib/constants";

interface FAQAccordionProps {
  items: { question: string; answer: string }[];
}

export function FAQAccordion({ items }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div>
      {items.map((item, i) => (
        <div key={i} style={{ borderBottom: "1px solid #E8E8E8" }}>
          <button
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "22px 0",
              background: "none",
              border: "none",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <span className="font-sans text-[17px] font-medium" style={{ color: BRAND.dark, paddingRight: 24 }}>
              {item.question}
            </span>
            <div
              style={{
                width: 36,
                height: 36,
                minWidth: 36,
                borderRadius: 10,
                background: BRAND.accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "transform 0.4s cubic-bezier(0.34,1.56,0.64,1)",
                transform: openIndex === i ? "rotate(45deg)" : "rotate(0)",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 8h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </button>
          <div
            style={{
              maxHeight: openIndex === i ? 300 : 0,
              overflow: "hidden",
              transition: "max-height 0.5s cubic-bezier(0.34,1.56,0.64,1)",
            }}
          >
            <p className="font-sans text-[15px]" style={{ color: BRAND.muted, lineHeight: 1.7, paddingBottom: 22, paddingRight: 60 }}>
              {item.answer}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
