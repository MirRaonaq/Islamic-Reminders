import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { App } from "./App";

test("shows the home title and explains that the collection is not yet available", () => {
  render(<App />);

  const home = within(screen.getByRole("main"));
  expect(
    home.getByRole("heading", { name: "Islamic Reminders" }),
  ).toBeVisible();
  expect(home.getByText(/collection is not available yet/i)).toBeVisible();
});
