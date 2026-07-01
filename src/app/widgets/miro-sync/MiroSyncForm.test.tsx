import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { join, dirname } from "path";
import { MiroSyncForm } from "./MiroSyncForm";

// ---------------------------------------------------------------------------
// Static assertion — MiroSyncForm.tsx must not reference process.env
// ---------------------------------------------------------------------------

describe("MiroSyncForm static assertion", () => {
  it("MiroSyncForm.tsx source text does not contain process.env", () => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    const source = readFileSync(join(__dirname, "MiroSyncForm.tsx"), "utf-8");
    expect(source).not.toContain("process.env");
  });
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SUCCESS_URL = "https://miro.com/app/board/abc123/?moveToWidget=frame789";

function makeFetchOk() {
  return vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ url: SUCCESS_URL }),
  });
}

function makeFetchError(errorText = "Miro not configured") {
  return vi.fn().mockResolvedValue({
    ok: false,
    status: 503,
    json: () => Promise.resolve({ error: errorText }),
  });
}

/** Mount MiroSyncForm with a console.error spy active during the render.
 *  Checks for hydration-style errors, restores the spy, then returns.
 */
function mountWithConsoleSpy() {
  const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  render(<MiroSyncForm />);
  const hydrationRegex =
    /Hydration|did not match|server rendered HTML didn't match/i;
  for (const call of errorSpy.mock.calls) {
    const first = call[0];
    if (typeof first === "string") {
      expect(first).not.toMatch(hydrationRegex);
    }
  }
  errorSpy.mockRestore();
}

/** Type into a textbox by firing a change event (avoids userEvent fake-timer issues). */
function typeInto(element: HTMLElement, value: string) {
  fireEvent.change(element, { target: { value } });
}

/** Submit the form by clicking the "Send to Miro" button and waiting for async state updates. */
async function submitForm() {
  await act(async () => {
    screen.getByRole("button", { name: "Send to Miro" }).click();
  });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("MiroSyncForm", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // -------------------------------------------------------------------------
  // No hydration warning on mount
  // -------------------------------------------------------------------------

  it("mounts without a hydration warning (console.error spy receives zero calls)", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<MiroSyncForm />);
    expect(spy.mock.calls.length).toBe(0);
    spy.mockRestore();
  });

  // -------------------------------------------------------------------------
  // Happy-path render — all four fields and submit button visible
  // -------------------------------------------------------------------------

  it("renders all four fields and the submit button (no env vars needed)", () => {
    mountWithConsoleSpy();

    expect(screen.getByRole("textbox", { name: /slug/i })).toBeInTheDocument();
    // code and note are textareas → role "textbox"
    expect(
      screen.getByRole("textbox", { name: /code snippet/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /note/i })).toBeInTheDocument();
    // file input — queried by label text
    expect(screen.getByLabelText(/screenshot/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Send to Miro" }),
    ).toBeInTheDocument();
  });

  // -------------------------------------------------------------------------
  // Slug input has required attribute
  // -------------------------------------------------------------------------

  it("slug input carries the required attribute", () => {
    mountWithConsoleSpy();
    const slugInput = screen.getByRole("textbox", { name: /slug/i });
    expect(slugInput).toHaveAttribute("required");
  });

  // -------------------------------------------------------------------------
  // Loading state
  // -------------------------------------------------------------------------

  it("shows 'Sending…' and disables the button while fetch is in flight", async () => {
    let resolveFetch!: (value: unknown) => void;
    const pendingFetch = new Promise((resolve) => {
      resolveFetch = resolve;
    });
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(pendingFetch));

    mountWithConsoleSpy();

    typeInto(screen.getByRole("textbox", { name: /slug/i }), "flashcard");

    // Click submit — the component sets status="loading" synchronously
    // (before the await of fetch resolves), so we check immediately after.
    act(() => {
      screen.getByRole("button", { name: "Send to Miro" }).click();
    });

    expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();

    // Resolve fetch so cleanup finishes cleanly
    await act(async () => {
      resolveFetch({
        ok: true,
        json: () => Promise.resolve({ url: SUCCESS_URL }),
      });
    });
  });

  // -------------------------------------------------------------------------
  // Fetch call — URL and method assertions
  // -------------------------------------------------------------------------

  it("calls fetch with URL /widgets/miro-sync/api and method POST on submit", async () => {
    const mockFetch = makeFetchOk();
    vi.stubGlobal("fetch", mockFetch);

    mountWithConsoleSpy();
    typeInto(screen.getByRole("textbox", { name: /slug/i }), "pomodoro");
    await submitForm();

    expect(mockFetch).toHaveBeenCalledOnce();
    const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/widgets/miro-sync/api");
    expect(init.method).toBe("POST");
  });

  // -------------------------------------------------------------------------
  // Success state
  // -------------------------------------------------------------------------

  it("renders CopyInput and 'Send another' button on HTTP 200", async () => {
    vi.stubGlobal("fetch", makeFetchOk());

    mountWithConsoleSpy();
    typeInto(screen.getByRole("textbox", { name: /slug/i }), "flashcard");
    await submitForm();

    // CopyInput renders a read-only textbox with the URL
    const urlInput = screen.getByRole("textbox") as HTMLInputElement;
    expect(urlInput.value).toBe(SUCCESS_URL);
    expect(urlInput.readOnly).toBe(true);

    expect(
      screen.getByRole("button", { name: "Send another" }),
    ).toBeInTheDocument();
  });

  // -------------------------------------------------------------------------
  // Error state
  // -------------------------------------------------------------------------

  it("renders the error message inline on non-200 response", async () => {
    vi.stubGlobal("fetch", makeFetchError("Miro not configured"));

    mountWithConsoleSpy();
    typeInto(screen.getByRole("textbox", { name: /slug/i }), "flashcard");
    await submitForm();

    expect(screen.getByText("Miro not configured")).toBeInTheDocument();
  });

  it("renders a network error message on fetch rejection", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network failure")),
    );

    mountWithConsoleSpy();
    typeInto(screen.getByRole("textbox", { name: /slug/i }), "flashcard");
    await submitForm();

    expect(screen.getByText(/network error/i)).toBeInTheDocument();
  });

  // -------------------------------------------------------------------------
  // Send another resets form
  // -------------------------------------------------------------------------

  it("'Send another' removes CopyInput, resets all fields, and re-enables submit", async () => {
    vi.stubGlobal("fetch", makeFetchOk());

    mountWithConsoleSpy();
    typeInto(screen.getByRole("textbox", { name: /slug/i }), "flashcard");
    await submitForm();

    // Confirm we are in success state
    expect(
      screen.getByRole("button", { name: "Send another" }),
    ).toBeInTheDocument();

    await act(async () => {
      screen.getByRole("button", { name: "Send another" }).click();
    });

    // CopyInput gone (no read-only textbox remains)
    const allTextboxes = screen.queryAllByRole("textbox");
    const readOnlyBoxes = allTextboxes.filter(
      (el) => (el as HTMLInputElement).readOnly,
    );
    expect(readOnlyBoxes.length).toBe(0);

    // Submit button back and enabled
    const submitButton = screen.getByRole("button", { name: "Send to Miro" });
    expect(submitButton).toBeInTheDocument();
    expect(submitButton).not.toBeDisabled();

    // Slug field is empty
    const newSlugInput = screen.getByRole("textbox", { name: /slug/i });
    expect((newSlugInput as HTMLInputElement).value).toBe("");
  });

  // -------------------------------------------------------------------------
  // Visual contract — className assertions
  // -------------------------------------------------------------------------

  it("form card root className matches /rounded-[10px]/ and /bg-[#101828]/", () => {
    const { container } = render(<MiroSyncForm />);
    // The outermost rendered element is the card div
    const card = container.firstElementChild as HTMLElement | null;
    expect(card).not.toBeNull();
    expect(card!.className).toMatch(/rounded-\[10px\]/);
    expect(card!.className).toMatch(/bg-\[#101828\]/);
  });

  it("Send to Miro button className matches /bg-[#155DFC]/, /h-[44px]/, /rounded-[8px]/", () => {
    mountWithConsoleSpy();
    const button = screen.getByRole("button", { name: "Send to Miro" });
    expect(button.className).toMatch(/bg-\[#155DFC\]/);
    expect(button.className).toMatch(/h-\[44px\]/);
    expect(button.className).toMatch(/rounded-\[8px\]/);
  });

  it("all interactive elements carry focus-visible:ring-2 and focus-visible:ring-[#3B82F6]", () => {
    mountWithConsoleSpy();
    const interactiveSelectors = ["input", "textarea", "button"];
    for (const sel of interactiveSelectors) {
      const elements = document.querySelectorAll<HTMLElement>(sel);
      for (const el of elements) {
        expect(el.className).toContain("focus-visible:ring-2");
        expect(el.className).toContain("focus-visible:ring-[#3B82F6]");
      }
    }
  });
});
