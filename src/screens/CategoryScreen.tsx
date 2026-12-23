import { Page, ReminderList, TopBar } from "../components/Chrome";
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
          <ReminderList items={items} detail={rowDetail} />
        )}
      </Page>
    </>
  );
}
