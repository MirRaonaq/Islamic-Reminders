import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App } from "./App";
import {
  categories,
  countLabel,
  getCategory,
  getReminders,
  type Reminder,
} from "./content/catalog";

const follows = (a: Node, b: Node) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

function bathroomRecitation(): Reminder {
  const reminder = getReminders("bathroom").find(
    (item) => item.arabic && item.etiquette,
  );
  if (!reminder) throw new Error("Expected a bathroom dua with etiquette");
  return reminder;
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "#/";
  window.scrollTo = vi.fn();
});

afterEach(cleanup);

test("browses every catalog category in order with its reminder count", () => {
  render(<App />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Islamic Reminders" }),
  ).toBeVisible();
  const browse = screen.getByRole("region", { name: "Browse by moment" });
  const links = within(browse).getAllByRole("link");

  expect(links).toHaveLength(categories.length);
  categories.forEach((category, index) => {
    expect(links[index]).toHaveTextContent(category.title);
    expect(links[index]).toHaveTextContent(
      countLabel(getReminders(category.id).length),
    );
  });
  expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute(
    "href",
    "#/settings",
  );

  const tabs = within(screen.getByRole("navigation", { name: "Tabs" }));
  expect(tabs.getByRole("link", { name: "Browse" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(tabs.getByRole("link", { name: "Search" })).toBeVisible();
  expect(tabs.getByRole("link", { name: "Favorites" })).toBeVisible();
});

test("navigates Browse → Category → Reminder and back, moving focus to each title", async () => {
  const bathroom = getCategory("bathroom");
  const reminder = bathroomRecitation();
  render(<App />);

  fireEvent.click(screen.getByRole("link", { name: /^Bathroom/ }));
  const categoryTitle = await screen.findByRole("heading", {
    level: 1,
    name: bathroom?.title,
  });
  expect(categoryTitle).toHaveFocus();

  const rows = screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("href")?.startsWith("#/reminder/"));
  expect(rows.map((row) => row.getAttribute("href"))).toEqual(
    getReminders("bathroom").map((item) => `#/reminder/${item.id}`),
  );
  const phases = getReminders("bathroom").map((item) => item.phase);
  expect(phases.indexOf("before")).toBeLessThan(phases.lastIndexOf("after"));

  fireEvent.click(
    screen.getByRole("link", { name: new RegExp(`^${reminder.title}`) }),
  );
  expect(
    await screen.findByRole("heading", { level: 1, name: reminder.title }),
  ).toHaveFocus();

  fireEvent.click(screen.getByRole("link", { name: "Back to Bathroom" }));
  expect(
    await screen.findByRole("heading", { level: 1, name: bathroom?.title }),
  ).toHaveFocus();

  fireEvent.click(screen.getByRole("link", { name: "Back to Browse" }));
  expect(
    await screen.findByRole("heading", { level: 1, name: "Islamic Reminders" }),
  ).toBeVisible();
});

test("renders a reminder in reading order with accessible Arabic and an offline citation", () => {
  const reminder = bathroomRecitation();
  window.location.hash = `#/reminder/${reminder.id}`;
  const { container } = render(<App />);

  const title = screen.getByRole("heading", { level: 1, name: reminder.title });
  const arabic = container.querySelector('[lang="ar"]');
  expect(arabic).toHaveAttribute("dir", "rtl");
  expect(arabic?.textContent).toBe(reminder.arabic);

  const transliteration = screen.getByText(reminder.transliteration!);
  const translation = screen.getByText(reminder.translation!);
  const etiquette = container.querySelector("ol");
  expect(etiquette).not.toBeNull();
  expect(within(etiquette!).getAllByRole("listitem")).toHaveLength(
    reminder.etiquette!.length,
  );

  const [source] = reminder.sources;
  const citation = screen.getByText(`${source.collection} ${source.reference}`);
  expect(citation.tagName).toBe("BDI");
  const link = screen.getByRole("link", {
    name: new RegExp(`Open on sunnah.com.*${source.reference}`),
  });
  expect(link).toHaveAttribute("href", source.url);

  const order = [
    title,
    arabic!,
    transliteration,
    translation,
    etiquette!,
    citation,
  ];
  order.slice(1).forEach((node, index) => {
    expect(follows(order[index], node)).toBe(true);
  });
});

test("labels a Qur'an citation with its source host", () => {
  window.location.hash = "#/reminder/entering-home-remember";
  render(<App />);

  const link = screen.getByRole("link", {
    name: /Open on quran\.com.*24:61/,
  });
  expect(link).toHaveAttribute("href", "https://quran.com/24/61");
});

test("persists the transliteration and translation display preferences", async () => {
  const reminder = bathroomRecitation();
  window.location.hash = "#/settings";
  render(<App />);

  const transliterationSwitch = screen.getByRole("switch", {
    name: "Show transliteration",
  });
  expect(transliterationSwitch).toBeChecked();
  fireEvent.click(transliterationSwitch);
  expect(localStorage.getItem("ir:v1:showTransliteration")).toBe("false");
  expect(transliterationSwitch).not.toBeChecked();

  window.location.hash = `#/reminder/${reminder.id}`;
  await screen.findByRole("heading", { level: 1, name: reminder.title });
  expect(screen.queryByText(reminder.transliteration!)).toBeNull();
  expect(screen.getByText(reminder.translation!)).toBeVisible();

  const translationChip = screen.getByRole("button", { name: "Translation" });
  expect(translationChip).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(translationChip);
  expect(localStorage.getItem("ir:v1:showTranslation")).toBe("false");
  expect(screen.queryByText(reminder.translation!)).toBeNull();

  const transliterationChip = screen.getByRole("button", {
    name: "Transliteration",
  });
  expect(transliterationChip).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(transliterationChip);
  expect(localStorage.getItem("ir:v1:showTransliteration")).toBe("true");
  expect(screen.getByText(reminder.transliteration!)).toBeVisible();
});

test("shows Not found with a Back control for unknown routes", () => {
  window.location.hash = "#/reminder/does-not-exist";
  render(<App />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Not found" }),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "Back to Browse" })).toHaveAttribute(
    "href",
    "#/",
  );
});
