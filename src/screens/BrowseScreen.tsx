import { BarButton, Page, TopBar } from "../components/Chrome";
import { CategoryIcon, SearchIcon } from "../components/Icons";
import { categories, countLabel, reminderCount } from "../content/catalog";
import { href } from "../router";

export function BrowseScreen() {
  return (
    <>
      <TopBar
        trailing={<BarButton href={href.settings()}>Settings</BarButton>}
      />
      <Page title="Islamic Reminders">
        <a
          href={href.search()}
          className="mt-4 flex min-h-11 items-center gap-2 rounded-xl bg-fill px-3 text-body text-secondary active:opacity-70 motion-safe:transition-opacity"
        >
          <SearchIcon className="size-5 flex-none" />
          <span>Search reminders</span>
        </a>
        <section aria-labelledby="browse-heading" className="mt-6">
          <h2
            id="browse-heading"
            className="mb-3 text-headline font-semibold tracking-tight"
          >
            Browse by moment
          </h2>
          {categories.length === 0 ? (
            <p className="text-secondary">No reminders are available yet.</p>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-3">
              {categories.map((category) => (
                <li key={category.id} className="flex">
                  <a
                    href={href.category(category.id)}
                    className="flex min-h-24 w-full flex-col justify-between gap-3 rounded-2xl bg-surface p-4 shadow-[0_0_0_1px_var(--app-separator)] active:opacity-70 motion-safe:transition-opacity"
                  >
                    <CategoryIcon
                      name={category.icon}
                      className="size-7 text-accent"
                    />
                    <span>
                      <span className="block font-semibold text-pretty">
                        {category.title}
                      </span>
                      <span className="block text-footnote text-secondary">
                        {countLabel(reminderCount(category.id))}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </Page>
    </>
  );
}
