"use client";

import { useState } from "react";

interface CopyInputProps {
  url: string;
}

export function CopyInput({ url }: CopyInputProps) {
  const [label, setLabel] = useState<"Copy" | "Copied!">("Copy");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setLabel("Copied!");
      setTimeout(() => {
        setLabel("Copy");
      }, 2000);
    } catch {
      // clipboard write rejected — label stays "Copy"
    }
  }

  return (
    <div className="flex items-center gap-[8px]">
      <input
        type="text"
        readOnly
        value={url}
        className="h-[40px] flex-1 rounded-[8px] border border-[#1E2939] bg-[#0B1220] px-[12px] py-[8px] text-[14px] leading-[20px] text-[#FFFFFF] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
      />
      <button
        type="button"
        onClick={handleCopy}
        className="h-[40px] w-[80px] shrink-0 rounded-[8px] bg-[#1E2939] text-[14px] leading-[20px] text-[#FFFFFF] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
      >
        {label}
      </button>
    </div>
  );
}
