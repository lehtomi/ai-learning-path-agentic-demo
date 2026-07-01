"use client";

import { useState } from "react";
import { CopyInput } from "./CopyInput";

type Status = "idle" | "loading" | "success" | "error";

export function MiroSyncForm() {
  const [slug, setSlug] = useState("");
  const [code, setCode] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData();
    formData.append("slug", slug);
    formData.append("code", code);
    if (screenshot) {
      formData.append("screenshot", screenshot);
    }
    formData.append("note", note);

    setStatus("loading");
    setErrorMessage(null);

    try {
      const response = await fetch("/widgets/miro-sync/api", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = (await response.json()) as { url: string };
        setResultUrl(data.url);
        setStatus("success");
      } else {
        const data = (await response.json()) as { error: string };
        setErrorMessage(data.error ?? "An error occurred");
        setStatus("error");
      }
    } catch {
      setErrorMessage("Network error — please try again");
      setStatus("error");
    }
  }

  function handleSendAnother() {
    setSlug("");
    setCode("");
    setScreenshot(null);
    setNote("");
    setResultUrl(null);
    setErrorMessage(null);
    setStatus("idle");
  }

  const isLoading = status === "loading";
  const isSuccess = status === "success";

  return (
    <div className="mx-auto max-w-[640px] rounded-[10px] border border-[#1E2939] bg-[#101828] p-[33px]">
      {!isSuccess ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-[16px]">
          {/* Slug field */}
          <div className="flex flex-col gap-[4px]">
            <label
              htmlFor="slug"
              className="[font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#99A1AF]"
            >
              Slug <span aria-hidden="true">*</span>
            </label>
            <input
              id="slug"
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. flashcard"
              className="h-[40px] w-full rounded-[8px] border border-[#1E2939] bg-[#0B1220] px-[12px] py-[8px] [font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#FFFFFF] placeholder-[#6B7280] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            />
          </div>

          {/* Code field */}
          <div className="flex flex-col gap-[4px]">
            <label
              htmlFor="code"
              className="[font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#99A1AF]"
            >
              Code snippet
            </label>
            <textarea
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here…"
              rows={4}
              className="h-[96px] w-full resize-none rounded-[8px] border border-[#1E2939] bg-[#0B1220] px-[12px] py-[8px] [font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#FFFFFF] placeholder-[#6B7280] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            />
          </div>

          {/* Screenshot field */}
          <div className="flex flex-col gap-[4px]">
            <label
              htmlFor="screenshot"
              className="[font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#99A1AF]"
            >
              Screenshot
            </label>
            <div className="rounded-[8px] border border-dashed border-[#1E2939] bg-[#0B1220] p-[24px] text-center">
              <input
                id="screenshot"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => setScreenshot(e.target.files?.[0] ?? null)}
                className="sr-only focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              />
              <label
                htmlFor="screenshot"
                className="cursor-pointer [font-family:var(--font-inter)] text-[12px] leading-[16px] text-[#99A1AF]"
              >
                {screenshot ? (
                  <span className="text-[#FFFFFF]">{screenshot.name}</span>
                ) : (
                  "Click to choose a PNG or JPEG file (max 5 MB)"
                )}
              </label>
            </div>
          </div>

          {/* Note field */}
          <div className="flex flex-col gap-[4px]">
            <label
              htmlFor="note"
              className="[font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#99A1AF]"
            >
              Note
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note…"
              rows={4}
              className="h-[96px] w-full resize-none rounded-[8px] border border-[#1E2939] bg-[#0B1220] px-[12px] py-[8px] [font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#FFFFFF] placeholder-[#6B7280] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="h-[44px] rounded-[8px] bg-[#155DFC] px-[16px] [font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#FFFFFF] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] disabled:opacity-60"
          >
            {isLoading ? "Sending…" : "Send to Miro"}
          </button>

          {/* Error message */}
          {status === "error" && errorMessage && (
            <p className="[font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#EF4444]">
              {errorMessage}
            </p>
          )}
        </form>
      ) : (
        <div className="flex flex-col gap-[24px]">
          <div className="flex flex-col gap-[4px]">
            <p className="[font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#99A1AF]">
              Miro frame link
            </p>
            <CopyInput url={resultUrl!} />
          </div>
          <button
            type="button"
            onClick={handleSendAnother}
            className="h-[44px] rounded-[8px] bg-[#1E2939] px-[16px] [font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#FFFFFF] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            Send another
          </button>
        </div>
      )}
    </div>
  );
}
