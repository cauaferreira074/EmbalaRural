import { fireEvent, render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Chips } from "@/components/Chips";

afterEach(cleanup);

describe("Category selection", () => {
  it("changes the selected category through a native button", () => {
    const onChange = vi.fn();
    const { getByRole } = render(<Chips items={["Copos", "Talheres"]} value={null} onChange={onChange} />);
    fireEvent.click(getByRole("button", { name: "Copos" }));
    expect(onChange).toHaveBeenCalledWith("Copos");
  });

  it("clears an active category when activated again", () => {
    const onChange = vi.fn();
    const { getByRole } = render(<Chips items={["Copos"]} value="Copos" onChange={onChange} />);
    fireEvent.click(getByRole("button", { name: "Copos" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("keeps the reset action available when categories are unavailable", () => {
    const onChange = vi.fn();
    const { getByRole } = render(<Chips value={null} onChange={onChange} />);
    fireEvent.click(getByRole("button", { name: "Todos" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});