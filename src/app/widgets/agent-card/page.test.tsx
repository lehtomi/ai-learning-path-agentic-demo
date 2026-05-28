import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import AgentCardPage from "./page";

describe("AgentCardPage — background override regression guard", () => {
  it("renders without console errors", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(<AgentCardPage />);
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("outermost element className matches -m-[48px]", () => {
    const { container } = render(<AgentCardPage />);
    const outermost = container.firstElementChild as HTMLElement;
    expect(outermost).not.toBeNull();
    expect(outermost.className).toMatch(/-m-\[48px\]/);
  });

  it("outermost element className matches bg-[#f3f3f3]", () => {
    const { container } = render(<AgentCardPage />);
    const outermost = container.firstElementChild as HTMLElement;
    expect(outermost).not.toBeNull();
    expect(outermost.className).toMatch(/bg-\[#f3f3f3\]/);
  });
});

describe("AgentCardPage — page-level integration smoke", () => {
  it('getByText("Specter") finds an element in the rendered page output', () => {
    render(<AgentCardPage />);
    expect(screen.getByText("Specter")).toBeInTheDocument();
  });

  it("a container with className matching /w-[393px]/ is present in the page output", () => {
    const { container } = render(<AgentCardPage />);
    const col = container.querySelector(".w-\\[393px\\]");
    expect(col).not.toBeNull();
    expect((col as HTMLElement).className).toMatch(/w-\[393px\]/);
  });
});

// Scenario: No client-side directive in the widget.
// Checks that no .tsx file under the widget folder contains the client
// component directive (the string formed by joining these two parts at
// runtime: '"use' + ' client"'). Names and comments intentionally avoid
// spelling the directive as a literal to prevent self-detection.
describe("No client-side directive in any widget .tsx file", () => {
  it("every .tsx file in src/app/widgets/agent-card/ is free of the client directive", () => {
    const widgetDir = dirname(fileURLToPath(import.meta.url));
    const tsxFiles = readdirSync(widgetDir).filter((f) => f.endsWith(".tsx"));
    expect(tsxFiles.length).toBeGreaterThan(0);
    // Build the directive string at runtime; do not write it as a literal here.
    const directive = ['"use', "client\""].join(" ");
    for (const file of tsxFiles) {
      const content = readFileSync(join(widgetDir, file), "utf-8");
      expect(content, `client directive found in ${file}`).not.toContain(
        directive,
      );
    }
  });
});
