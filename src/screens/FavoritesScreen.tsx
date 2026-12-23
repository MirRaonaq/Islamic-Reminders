import { Page, ReminderList, TopBar } from "../components/Chrome";
import { StarIcon } from "../components/Icons";
import { placeLabel } from "../content/catalog";
import { useFavorites } from "../favorites";
import { href } from "../router";

export function FavoritesScreen() {
  const { favorites } = useFavorites();

  return (
    <>
      <TopBar />
      <Page title="Favorites">
        {favorites.length === 0 ? (
          <div className="mt-12 flex flex-col items-center text-center">
            <StarIcon className="size-12 text-secondary" />
            <h2 className="mt-3 text-headline font-semibold">
              No favorites yet
            </h2>
            <p className="mt-1 max-w-[22rem] text-secondary">
              Your saved reminders will appear here. Open any reminder and tap
              the star at the top to save it.
            </p>
            <a
              href={href.browse()}
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-canvas active:opacity-70 motion-safe:transition-opacity"
            >
              Browse reminders
            </a>
          </div>
        ) : (
          <ReminderList
            label="Saved reminders"
            items={favorites}
            detail={placeLabel}
          />
        )}
        <p
          className={`mt-3 px-4 text-footnote text-secondary ${
            favorites.length === 0 ? "text-center" : ""
          }`}
        >
          Favorites are saved on this device only.
        </p>
      </Page>
    </>
  );
}
