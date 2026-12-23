import { useMemo, useRef } from "react";
import { Page, ReminderList, TopBar } from "../components/Chrome";
import { ClearIcon, SearchIcon } from "../components/Icons";
import { categories, getCategory, placeLabel } from "../content/catalog";
import { href, replaceHash } from "../router";
import { searchReminders } from "../search";

const suggestionIds = ["sleeping", "leaving-home", "eating-drinking", "wudu"];

const chipClass =
  "inline-flex min-h-11 items-center rounded-full border border-control-off px-4 text-footnote font-medium text-ink active:opacity-70 motion-safe:transition-opacity";

function resultsLabel(count: number) {
  return count === 1 ? "1 result" : `${count} results`;
}

export function SearchScreen({ query }: { query: string }) {
  const input = useRef<HTMLInputElement>(null);
  const trimmed = query.trim();
  const results = useMemo(() => searchReminders(query), [query]);
  const suggestions = useMemo(() => {
    const picked = suggestionIds.flatMap((id) => getCategory(id) ?? []);
    return picked.length > 0 ? picked : categories.slice(0, 4);
  }, []);

  // The query lives in the URL so Back from a result restores it.
  const setQuery = (next: string) => replaceHash(href.search(next));

  const clear = () => {
    setQuery("");
    input.current?.focus();
  };

  return (
    <>
      <TopBar />
      <Page title="Search">
        <form
          role="search"
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            input.current?.blur();
          }}
        >
          <div className="relative flex items-center">
            <SearchIcon className="pointer-events-none absolute start-3 size-5 text-secondary" />
            <input
              ref={input}
              type="search"
              aria-label="Search reminders"
              placeholder="Moments, meanings, or words"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              dir="auto"
              data-autofocus={trimmed ? undefined : ""}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="search-field min-h-11 w-full rounded-xl bg-fill ps-10 pe-11 text-body text-ink placeholder:text-secondary"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={clear}
                className="absolute end-0 inline-flex size-11 items-center justify-center rounded-xl text-secondary active:opacity-60"
              >
                <ClearIcon className="size-5" />
              </button>
            )}
          </div>
        </form>

        <p role="status" className="sr-only">
          {trimmed &&
            (results.length > 0 ? resultsLabel(results.length) : "No results")}
        </p>

        {!trimmed ? (
          <section aria-labelledby="suggestions-heading" className="mt-7">
            <p className="text-secondary">
              Search moments, titles, meanings, transliteration or Arabic.
              Capital letters and diacritics don’t matter.
            </p>
            <h2
              id="suggestions-heading"
              className="mt-6 mb-2 text-footnote font-semibold tracking-wide text-secondary uppercase"
            >
              Try
            </h2>
            <ul className="flex flex-wrap gap-2">
              {suggestions.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    className={chipClass}
                    onClick={() => setQuery(category.title)}
                  >
                    {category.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : results.length === 0 ? (
          <div className="mt-10 text-center">
            <p className="text-headline font-semibold text-balance wrap-anywhere">
              No results for “<bdi>{trimmed}</bdi>”
            </p>
            <p className="mt-1 text-secondary">
              Check the spelling, or try a moment like “Sleeping”.
            </p>
            <button
              type="button"
              onClick={clear}
              className={`mt-5 ${chipClass}`}
            >
              Clear search
            </button>
          </div>
        ) : (
          <ReminderList label="Results" items={results} detail={placeLabel} />
        )}
      </Page>
    </>
  );
}
