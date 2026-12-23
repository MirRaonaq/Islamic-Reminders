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

test.each([
  ["title", "  BEFORE, ENTERING  "],
  ["English meaning", "female devils"],
  ["transliteration", "AUDHU BIKA"],
  ["Arabic without harakat", "الخبائث"],
])("finds a reminder locally by %s", (_field, query) => {
  const reminder = bathroomRecitation();
  window.location.hash = "#/search";
  render(<App />);

  fireEvent.change(
    screen.getByRole("searchbox", { name: "Search reminders" }),
    {
      target: { value: query },
    },
  );

  const results = within(screen.getByRole("list", { name: "Results" }));
  expect(
    results.getByRole("link", {
      name: /Before entering the bathroom.*Bathroom/,
    }),
  ).toHaveAttribute("href", `#/reminder/${reminder.id}`);
  expect(screen.getByRole("status")).toHaveTextContent(/\d+ results?/);
});

test("focuses the search field when opening the empty Search tab", async () => {
  render(<App />);

  fireEvent.click(screen.getByRole("link", { name: "Search" }));
  expect(
    await screen.findByRole("searchbox", { name: "Search reminders" }),
  ).toHaveFocus();
});

test("clears a no-result query and finds reminders by category", () => {
  window.location.hash = "#/search";
  render(<App />);

  const input = screen.getByRole("searchbox", {
    name: "Search reminders",
  });
  const suggestions = screen.getByRole("region", { name: "Try" });

  fireEvent.change(input, { target: { value: "  " } });
  expect(suggestions).toBeVisible();
  expect(
    screen.queryByRole("list", { name: "Results" }),
  ).not.toBeInTheDocument();

  fireEvent.change(input, { target: { value: "zz-no-such-reminder" } });
  expect(screen.getByRole("status")).toHaveTextContent("No results");
  expect(screen.queryByRole("region", { name: "Try" })).not.toBeInTheDocument();

  const clear = within(screen.getByRole("search")).getByRole("button", {
    name: "Clear search",
  });
  clear.focus();
  fireEvent.click(clear);
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(screen.getByRole("status")).toBeEmptyDOMElement();

  fireEvent.click(screen.getByRole("button", { name: "Sleeping" }));
  expect(input).toHaveValue("Sleeping");
  expect(
    within(screen.getByRole("list", { name: "Results" })).getByRole("link", {
      name: /On going to bed.*Sleeping/,
    }),
  ).toBeVisible();
});

test("opens a search result without changing its Arabic and returns to the same query", async () => {
  const reminder = bathroomRecitation();
  window.location.hash = "#/search";
  const { container } = render(<App />);

  const query = "الخبائث";
  fireEvent.change(
    screen.getByRole("searchbox", { name: "Search reminders" }),
    {
      target: { value: query },
    },
  );
  fireEvent.click(
    screen.getByRole("link", { name: /^Before entering the bathroom/ }),
  );

  expect(
    await screen.findByRole("heading", { name: reminder.title, level: 1 }),
  ).toHaveFocus();
  const arabic = container.querySelector('[lang="ar"]');
  expect(arabic).toHaveAttribute("dir", "rtl");
  expect(arabic?.textContent).toBe(reminder.arabic);

  fireEvent.click(screen.getByRole("link", { name: "Back to Search" }));
  expect(
    await screen.findByRole("searchbox", { name: "Search reminders" }),
  ).toHaveValue(query);
  expect(
    screen.getByRole("link", { name: /^Before entering the bathroom/ }),
  ).toBeVisible();
});

test("saves a favorite, reopens it after remount, and removes it from Favorites", async () => {
  const reminder = bathroomRecitation();
  window.location.hash = `#/reminder/${reminder.id}`;
  const first = render(<App />);

  fireEvent.click(
    screen.getByRole("button", { name: "Favorite", pressed: false }),
  );
  expect(
    screen.getByRole("button", { name: "Favorite", pressed: true }),
  ).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("Added to Favorites");

  fireEvent.click(screen.getByRole("link", { name: "Favorites" }));
  await screen.findByRole("list", { name: "Saved reminders" });
  first.unmount();
  const second = render(<App />);

  const saved = within(screen.getByRole("list", { name: "Saved reminders" }));
  fireEvent.click(
    saved.getByRole("link", { name: /^Before entering the bathroom/ }),
  );
  expect(
    await screen.findByRole("heading", { name: reminder.title, level: 1 }),
  ).toHaveFocus();
  fireEvent.click(
    screen.getByRole("button", { name: "Favorite", pressed: true }),
  );
  expect(
    screen.getByRole("button", { name: "Favorite", pressed: false }),
  ).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent(
    "Removed from Favorites",
  );

  fireEvent.click(screen.getByRole("link", { name: "Back to Favorites" }));
  expect(
    await screen.findByRole("heading", { name: "No favorites yet" }),
  ).toBeVisible();
  second.unmount();
  render(<App />);

  expect(
    screen.queryByRole("list", { name: "Saved reminders" }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("link", { name: "Browse reminders" }));
  expect(
    await screen.findByRole("region", { name: "Browse by moment" }),
  ).toBeVisible();
});

test("persists forced Dark and Light modes and releases the override in System", () => {
  window.location.hash = "#/settings";
  let app = render(<App />);
  const option = (name: string) =>
    within(screen.getByRole("radiogroup", { name: "Appearance" })).getByRole(
      "radio",
      { name },
    );
  const root = document.documentElement;
  expect(option("System")).toBeChecked();
  expect(root.style.colorScheme).toBe("");

  for (const [label, scheme] of [
    ["Dark", "dark"],
    ["Light", "light"],
  ]) {
    fireEvent.click(option(label));
    expect(root.style.colorScheme).toBe(scheme);
    app.unmount();
    app = render(<App />);
    expect(option(label)).toBeChecked();
    expect(root.style.colorScheme).toBe(scheme);
  }

  fireEvent.click(option("System"));
  app.unmount();
  render(<App />);
  expect(option("System")).toBeChecked();
  expect(root).toHaveAttribute("data-appearance", "system");
  expect(root.style.colorScheme).toBe("");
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
