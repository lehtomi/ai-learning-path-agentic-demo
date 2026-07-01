import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { CopyInput } from "./CopyInput";

const TEST_URL = "https://miro.com/app/board/abc123/?moveToWidget=frame456";

function mountWithConsoleSpy() {
  const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  const result = render(<CopyInput url={TEST_URL} />);
  const hydrationRegex =
    /Hydration|did not match|server rendered HTML didn't match/i;
  for (const call of errorSpy.mock.calls) {
    const first = call[0];
    if (typeof first === "string") {
      expect(first).not.toMatch(hydrationRegex);
    }
  }
  errorSpy.mockRestore();
  return result;
}

describe("CopyInput", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("mounts without a hydration warning (console.error spy)", () => {
    mountWithConsoleSpy();
  });

  it("renders a read-only input displaying the URL", () => {
    mountWithConsoleSpy();
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe(TEST_URL);
    expect(input.readOnly).toBe(true);
  });

  it('renders a button with initial label "Copy"', () => {
    mountWithConsoleSpy();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it('clicking "Copy" calls navigator.clipboard.writeText with the URL', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    mountWithConsoleSpy();
    const button = screen.getByRole("button", { name: "Copy" });

    await act(async () => {
      button.click();
    });

    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith(TEST_URL);

    vi.unstubAllGlobals();
  });

  it('on successful clipboard write, button label changes to "Copied!" then reverts after 2000 ms', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    mountWithConsoleSpy();
    const button = screen.getByRole("button", { name: "Copy" });

    await act(async () => {
      button.click();
    });

    expect(screen.getByRole("button", { name: "Copied!" })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();

    vi.unstubAllGlobals();
  });

  it('on rejected clipboard write, button label remains "Copy"', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    mountWithConsoleSpy();
    const button = screen.getByRole("button", { name: "Copy" });

    await act(async () => {
      button.click();
    });

    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Copied!" }),
    ).not.toBeInTheDocument();

    vi.unstubAllGlobals();
  });

  it("input className matches expected Tailwind classes", () => {
    mountWithConsoleSpy();
    const input = screen.getByRole("textbox");
    expect(input.className).toMatch(/bg-\[#0B1220\]/);
    expect(input.className).toMatch(/rounded-\[8px\]/);
    expect(input.className).toMatch(/h-\[40px\]/);
    expect(input.className).toContain("focus-visible:ring-2");
    expect(input.className).toContain("focus-visible:ring-[#3B82F6]");
  });

  it("Copy button className matches expected Tailwind classes", () => {
    mountWithConsoleSpy();
    const button = screen.getByRole("button", { name: "Copy" });
    expect(button.className).toMatch(/bg-\[#1E2939\]/);
    expect(button.className).toMatch(/h-\[40px\]/);
    expect(button.className).toMatch(/w-\[80px\]/);
    expect(button.className).toMatch(/rounded-\[8px\]/);
    expect(button.className).toContain("focus-visible:ring-2");
    expect(button.className).toContain("focus-visible:ring-[#3B82F6]");
  });
});
