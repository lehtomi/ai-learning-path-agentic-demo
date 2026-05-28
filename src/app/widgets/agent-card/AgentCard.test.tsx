import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AgentCard } from "./AgentCard";
import type { AgentData } from "./AgentCard";

const canonicalFixture: AgentData = {
  codename: "Specter",
  status: "Deep Cover",
  stats: [
    { label: "Real Name", value: "Classified" },
    { label: "Agency", value: "Mossad" },
    { label: "Specialty", value: "Assassination & Sabotage" },
    { label: "Location", value: "Classified" },
    { label: "Clearance level", value: "10 / 10" },
    { label: "Missions completed", value: "78" },
  ],
  dossier:
    "Identity fully classified. Believed to be behind at least a dozen high-profile neutralizations. No confirmed photograph exists. Rumored to have retired twice.",
};

describe("AgentCard", () => {
  it("renders without hydration warnings", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(<AgentCard data={canonicalFixture} />);
      const hydrationRegex =
        /Hydration|did not match|server rendered HTML didn't match/i;
      for (const call of errorSpy.mock.calls) {
        const first = call[0];
        if (typeof first === "string") {
          expect(first).not.toMatch(hydrationRegex);
        }
      }
    } finally {
      errorSpy.mockRestore();
    }
  });

  describe("canonical fixture — content assertions", () => {
    it("renders codename Specter", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Specter")).toBeInTheDocument();
    });

    it("renders status Deep Cover", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Deep Cover")).toBeInTheDocument();
    });

    it("renders stat label Real Name", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Real Name")).toBeInTheDocument();
    });

    it("renders two Classified values (Real Name and Location)", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getAllByText("Classified")).toHaveLength(2);
    });

    it("renders stat Agency and value Mossad", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Agency")).toBeInTheDocument();
      expect(screen.getByText("Mossad")).toBeInTheDocument();
    });

    it("renders stat Specialty and value Assassination & Sabotage", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Specialty")).toBeInTheDocument();
      expect(screen.getByText("Assassination & Sabotage")).toBeInTheDocument();
    });

    it("renders stat Location label", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Location")).toBeInTheDocument();
    });

    it("renders stat Clearance level and value 10 / 10", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Clearance level")).toBeInTheDocument();
      expect(screen.getByText("10 / 10")).toBeInTheDocument();
    });

    it("renders stat Missions completed and value 78", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Missions completed")).toBeInTheDocument();
      expect(screen.getByText("78")).toBeInTheDocument();
    });

    it("renders Dossier heading", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(screen.getByText("Dossier")).toBeInTheDocument();
    });

    it("renders dossier body starting with Identity fully classified", () => {
      render(<AgentCard data={canonicalFixture} />);
      expect(
        screen.getByText(/Identity fully classified/),
      ).toBeInTheDocument();
    });
  });

  describe("badge dot color variants", () => {
    it("Deep Cover badge dot has color class #F97316", () => {
      const { container } = render(
        <AgentCard data={{ ...canonicalFixture, status: "Deep Cover" }} />,
      );
      const dot = container.querySelector('[aria-hidden="true"]');
      expect(dot).not.toBeNull();
      expect(dot!.className).toMatch(/bg-\[#F97316\]/);
    });

    it("Active badge dot has color class #22C55E", () => {
      const { container } = render(
        <AgentCard data={{ ...canonicalFixture, status: "Active" }} />,
      );
      const dot = container.querySelector('[aria-hidden="true"]');
      expect(dot).not.toBeNull();
      expect(dot!.className).toMatch(/bg-\[#22C55E\]/);
    });

    it("Burned badge dot has color class #EF4444", () => {
      const { container } = render(
        <AgentCard data={{ ...canonicalFixture, status: "Burned" }} />,
      );
      const dot = container.querySelector('[aria-hidden="true"]');
      expect(dot).not.toBeNull();
      expect(dot!.className).toMatch(/bg-\[#EF4444\]/);
    });
  });

  describe("badge structural scenarios", () => {
    it("badge renders as a pill: rounded-[40px] and bg-[#eeeeee]", () => {
      const { container } = render(<AgentCard data={canonicalFixture} />);
      // The badge is the flex row containing the dot and status text
      const badge = container.querySelector(".rounded-\\[40px\\]");
      expect(badge).not.toBeNull();
      expect(badge!.className).toMatch(/rounded-\[40px\]/);
      expect(badge!.className).toMatch(/bg-\[#eeeeee\]/);
    });

    it("badge dot is decorative: aria-hidden=true and no role", () => {
      const { container } = render(<AgentCard data={canonicalFixture} />);
      const dot = container.querySelector('[aria-hidden="true"]');
      expect(dot).not.toBeNull();
      expect(dot!.getAttribute("aria-hidden")).toBe("true");
      expect(dot!.getAttribute("role")).toBeNull();
    });
  });

  describe("structural and styling scenarios", () => {
    it("stat card and dossier card have correct width w-[359px] and radius rounded-[8px]", () => {
      const { container } = render(<AgentCard data={canonicalFixture} />);
      const cards = container.querySelectorAll(".w-\\[359px\\]");
      expect(cards.length).toBeGreaterThanOrEqual(2);
      for (const card of cards) {
        expect(card.className).toMatch(/w-\[359px\]/);
        expect(card.className).toMatch(/rounded-\[8px\]/);
      }
    });

    it("hero placeholder has correct aspect ratio aspect-[395/256]", () => {
      const { container } = render(<AgentCard data={canonicalFixture} />);
      const hero = container.querySelector(".aspect-\\[395\\/256\\]");
      expect(hero).not.toBeNull();
      expect(hero!.className).toMatch(/aspect-\[395\/256\]/);
    });

    it("outer column has fixed width w-[393px]", () => {
      const { container } = render(<AgentCard data={canonicalFixture} />);
      const column = container.querySelector(".w-\\[393px\\]");
      expect(column).not.toBeNull();
      expect(column!.className).toMatch(/w-\[393px\]/);
    });
  });
});
