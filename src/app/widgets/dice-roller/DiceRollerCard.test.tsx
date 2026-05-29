import { describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { DiceRollerCard } from "./DiceRollerCard";

// A deterministic rand that always returns 0.5 → floor(0.5 * sides) + 1
// For sides=6: floor(3) + 1 = 4
// For sides=20: floor(10) + 1 = 11
const fixedRand = () => 0.5;

// rand returning 0 → always gives the minimum face value (1)
const minRand = () => 0;

// rand returning 0.9999 → always gives the maximum face value (sides)
const maxRand = () => 0.9999;

function renderWithSpy(ui: React.ReactElement) {
  const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  const result = render(ui);
  return { ...result, errorSpy };
}

function assertNoConsoleErrors(errorSpy: ReturnType<typeof vi.spyOn>) {
  expect(errorSpy.mock.calls.length).toBe(0);
  errorSpy.mockRestore();
}

describe("DiceRollerCard", () => {
  it("initial mount: dice count select has value '1' and die sides select has value '6'", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard />);
    const diceCountSelect = screen.getByLabelText(/number of dice/i);
    const dieSidesSelect = screen.getByLabelText(/die sides/i);
    expect(diceCountSelect).toHaveValue("1");
    expect(dieSidesSelect).toHaveValue("6");
    assertNoConsoleErrors(errorSpy);
  });

  it("initial mount: no result section is rendered", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard />);
    expect(screen.queryByRole("list", { name: /results/i })).toBeNull();
    assertNoConsoleErrors(errorSpy);
  });

  it("initial mount: history section renders 'No rolls yet'", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard />);
    expect(screen.getByText(/no rolls yet/i)).toBeInTheDocument();
    assertNoConsoleErrors(errorSpy);
  });

  it("die sides select contains exactly [4, 6, 8, 10, 12, 20] options", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard />);
    const dieSidesSelect = screen.getByLabelText(/die sides/i);
    const options = within(dieSidesSelect as HTMLElement).getAllByRole("option");
    expect(options).toHaveLength(6);
    const values = options.map((o) => Number((o as HTMLOptionElement).value));
    expect(values).toEqual([4, 6, 8, 10, 12, 20]);
    assertNoConsoleErrors(errorSpy);
  });

  it("dice count select contains exactly [1..10] options", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard />);
    const diceCountSelect = screen.getByLabelText(/number of dice/i);
    const options = within(diceCountSelect as HTMLElement).getAllByRole("option");
    expect(options).toHaveLength(10);
    const values = options.map((o) => Number((o as HTMLOptionElement).value));
    expect(values).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assertNoConsoleErrors(errorSpy);
  });

  it("clicking Roll with diceCount=3 renders exactly 3 die badges", () => {
    const { errorSpy } = renderWithSpy(
      <DiceRollerCard rand={fixedRand} />,
    );
    const diceCountSelect = screen.getByLabelText(/number of dice/i);
    act(() => {
      fireEvent.change(diceCountSelect, { target: { value: "3" } });
    });
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    const resultsList = screen.getByRole("list", { name: /results/i });
    const badges = within(resultsList).getAllByRole("listitem");
    expect(badges).toHaveLength(3);
    assertNoConsoleErrors(errorSpy);
  });

  it("each die badge displays a number in [1, sides] with deterministic rand", () => {
    // fixedRand = 0.5, sides = 6 → floor(0.5*6)+1 = 4
    const { errorSpy } = renderWithSpy(
      <DiceRollerCard rand={fixedRand} />,
    );
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    const resultsList = screen.getByRole("list", { name: /results/i });
    const badges = within(resultsList).getAllByRole("listitem");
    expect(badges).toHaveLength(1);
    expect(badges[0]).toHaveTextContent("4");
    assertNoConsoleErrors(errorSpy);
  });

  it("min rand (0) gives die value of 1 for default 1d6", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard rand={minRand} />);
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    const resultsList = screen.getByRole("list", { name: /results/i });
    expect(within(resultsList).getAllByRole("listitem")[0]).toHaveTextContent("1");
    assertNoConsoleErrors(errorSpy);
  });

  it("max rand (0.9999) gives die value equal to sides for default 1d6", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard rand={maxRand} />);
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    // floor(0.9999 * 6) + 1 = floor(5.9994) + 1 = 5 + 1 = 6
    const resultsList = screen.getByRole("list", { name: /results/i });
    expect(within(resultsList).getAllByRole("listitem")[0]).toHaveTextContent("6");
    assertNoConsoleErrors(errorSpy);
  });

  it("total sum display shows arithmetic sum of all die badges", () => {
    // fixedRand = 0.5, sides = 6 → each die = 4; diceCount = 3 → total = 12
    const { errorSpy } = renderWithSpy(
      <DiceRollerCard rand={fixedRand} />,
    );
    const diceCountSelect = screen.getByLabelText(/number of dice/i);
    act(() => {
      fireEvent.change(diceCountSelect, { target: { value: "3" } });
    });
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    // Total is 3 * 4 = 12; scope to the aria-labeled total container
    const totalEl = screen.getByLabelText(/^total$/i);
    expect(totalEl).toHaveTextContent("12");
    assertNoConsoleErrors(errorSpy);
  });

  it("clicking Roll 3 times produces exactly 3 history entries", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard rand={fixedRand} />);
    const rollButton = screen.getByRole("button", { name: /roll/i });
    for (let i = 0; i < 3; i++) {
      act(() => {
        rollButton.click();
      });
    }
    const historyList = screen.getByRole("list", { name: /^history$/i });
    const entries = within(historyList).getAllByRole("listitem");
    expect(entries).toHaveLength(3);
    assertNoConsoleErrors(errorSpy);
  });

  it("after 6 clicks of Roll, history contains exactly 5 entries", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard rand={fixedRand} />);
    const rollButton = screen.getByRole("button", { name: /roll/i });
    for (let i = 0; i < 6; i++) {
      act(() => {
        rollButton.click();
      });
    }
    const historyList = screen.getByRole("list", { name: /^history$/i });
    const entries = within(historyList).getAllByRole("listitem");
    expect(entries).toHaveLength(5);
    assertNoConsoleErrors(errorSpy);
  });

  it("each history entry displays NdM format and total sum", () => {
    // fixedRand = 0.5, diceCount=2, sides=12 → each die=7, total=14, config="2d12"
    const { errorSpy } = renderWithSpy(<DiceRollerCard rand={fixedRand} />);
    const diceCountSelect = screen.getByLabelText(/number of dice/i);
    const dieSidesSelect = screen.getByLabelText(/die sides/i);
    act(() => {
      fireEvent.change(diceCountSelect, { target: { value: "2" } });
      fireEvent.change(dieSidesSelect, { target: { value: "12" } });
    });
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    // floor(0.5 * 12) + 1 = 7; two dice → total = 14; config = "2d12"
    const historyList = screen.getByRole("list", { name: /^history$/i });
    const entries = within(historyList).getAllByRole("listitem");
    expect(entries).toHaveLength(1);
    expect(entries[0].textContent).toMatch(/2d12/);
    expect(entries[0].textContent).toMatch(/14/);
    assertNoConsoleErrors(errorSpy);
  });

  it("most recent roll appears as first history entry (prepend order)", () => {
    // First roll: 1d6 (fixedRand → value=4, total=4, config=1d6)
    // Second roll: change to 1d4 (fixedRand → floor(0.5*4)+1=3, total=3, config=1d4)
    const { errorSpy } = renderWithSpy(<DiceRollerCard rand={fixedRand} />);
    const rollButton = screen.getByRole("button", { name: /roll/i });
    act(() => {
      rollButton.click(); // 1d6 → total=4
    });

    const dieSidesSelect = screen.getByLabelText(/die sides/i);
    act(() => {
      fireEvent.change(dieSidesSelect, { target: { value: "4" } });
    });
    act(() => {
      rollButton.click(); // 1d4 → total=3
    });

    const historyList = screen.getByRole("list", { name: /^history$/i });
    const entries = within(historyList).getAllByRole("listitem");
    expect(entries).toHaveLength(2);
    // Most recent (1d4) should be first
    expect(entries[0].textContent).toMatch(/1d4/);
    // Previous (1d6) should be second
    expect(entries[1].textContent).toMatch(/1d6/);
    assertNoConsoleErrors(errorSpy);
  });

  it("changing dice count select and rolling produces correct badge count", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard rand={fixedRand} />);
    const diceCountSelect = screen.getByLabelText(/number of dice/i);
    act(() => {
      fireEvent.change(diceCountSelect, { target: { value: "5" } });
    });
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    const resultsList = screen.getByRole("list", { name: /results/i });
    expect(within(resultsList).getAllByRole("listitem")).toHaveLength(5);
    assertNoConsoleErrors(errorSpy);
  });

  it("die sides select set to 20 and rolling gives badges in [1, 20] with deterministic rand", () => {
    // fixedRand = 0.5, sides = 20 → floor(0.5*20)+1 = 11
    const { errorSpy } = renderWithSpy(<DiceRollerCard rand={fixedRand} />);
    const dieSidesSelect = screen.getByLabelText(/die sides/i);
    act(() => {
      fireEvent.change(dieSidesSelect, { target: { value: "20" } });
    });
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    const resultsList = screen.getByRole("list", { name: /results/i });
    const badges = within(resultsList).getAllByRole("listitem");
    for (const badge of badges) {
      const val = Number(badge.textContent);
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(20);
    }
    expect(badges[0]).toHaveTextContent("11");
    assertNoConsoleErrors(errorSpy);
  });

  it("Roll button className matches focus-visible:ring-2 and focus-visible:ring-[#3B82F6]", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard />);
    const rollButton = screen.getByRole("button", { name: /roll/i });
    expect(rollButton.className).toMatch(/focus-visible:ring-2/);
    expect(rollButton.className).toMatch(/focus-visible:ring-\[#3B82F6\]/);
    assertNoConsoleErrors(errorSpy);
  });

  it("dice count select and die sides select each have focus-visible ring classes", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard />);
    const diceCountSelect = screen.getByLabelText(/number of dice/i);
    const dieSidesSelect = screen.getByLabelText(/die sides/i);
    expect(diceCountSelect.className).toMatch(/focus-visible:ring-2/);
    expect(diceCountSelect.className).toMatch(/focus-visible:ring-\[#3B82F6\]/);
    expect(dieSidesSelect.className).toMatch(/focus-visible:ring-2/);
    expect(dieSidesSelect.className).toMatch(/focus-visible:ring-\[#3B82F6\]/);
    assertNoConsoleErrors(errorSpy);
  });

  it("card root element className matches /p-[24px]/ and /rounded-[10px]/", () => {
    const { container, errorSpy } = renderWithSpy(<DiceRollerCard />);
    const card = container.firstElementChild as HTMLElement;
    expect(card.className).toMatch(/p-\[24px\]/);
    expect(card.className).toMatch(/rounded-\[10px\]/);
    assertNoConsoleErrors(errorSpy);
  });

  it("mounts without hydration errors (console.error spy receives zero calls)", () => {
    const { errorSpy } = renderWithSpy(<DiceRollerCard />);
    assertNoConsoleErrors(errorSpy);
  });

  it("remounting resets all state to initial values", () => {
    const { errorSpy: spy1, unmount } = renderWithSpy(
      <DiceRollerCard rand={fixedRand} />,
    );
    act(() => {
      screen.getByRole("button", { name: /roll/i }).click();
    });
    expect(screen.getByRole("list", { name: /results/i })).toBeInTheDocument();
    assertNoConsoleErrors(spy1);
    unmount();

    const { errorSpy: spy2 } = renderWithSpy(<DiceRollerCard />);
    expect(screen.queryByRole("list", { name: /results/i })).toBeNull();
    expect(screen.getByText(/no rolls yet/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/number of dice/i)).toHaveValue("1");
    expect(screen.getByLabelText(/die sides/i)).toHaveValue("6");
    assertNoConsoleErrors(spy2);
  });
});
