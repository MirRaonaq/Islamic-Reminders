import { Page, TopBar } from "../components/Chrome";
import { ChevronRightIcon } from "../components/Icons";
import {
  countLabel,
  getReminders,
  phaseLabel,
  type Category,
  type Reminder,
} from "../content/catalog";
import { href } from "../router";

function rowDetail(reminder: Reminder) {
  return [
    reminder.phase && phaseLabel[reminder.phase],
    !reminder.arabic && "Etiquette",
  ]
    .filter(Boolean)
    .join(" · ");
}

export function CategoryScreen({ category }: { category: Category }) {
  const items = getReminders(category.id);

  return (
    <>
      <TopBar back={{ to: href.browse(), label: "Browse" }} />
      <Page title={category.title}>
        <p className="mt-1 text-footnote text-secondary">
          {countLabel(items.length)}
        </p>
        {items.length === 0 ? (
          <p className="mt-6 text-secondary">
            Reminders for this moment are still being reviewed.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-separator overflow-hidden rounded-2xl bg-surface shadow-[0_0_0_1px_var(--app-separator)]">
            {items.map((reminder) => {
              const detail = rowDetail(reminder);
              return (
                <li key={reminder.id}>
                  <a
                    href={href.reminder(reminder.id)}
                    className="flex min-h-14 items-center gap-3 px-4 py-3 active:bg-separator/40 motion-safe:transition-colors"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-pretty">
                        {reminder.title}
                      </span>
                      {detail && (
                        <span className="block text-footnote text-secondary">
                          {detail}
                        </span>
                      )}
                    </span>
                    <ChevronRightIcon className="size-4 flex-none text-secondary" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </Page>
    </>
  );
}
