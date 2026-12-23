import type { MouseEvent, ReactNode } from "react";
import { href, useNavigation, type Route } from "../router";
import { BrowseIcon, ChevronLeftIcon, SearchIcon, StarIcon } from "./Icons";

type Back = { to: string; label: string };

function BackLink({ to, label }: Back) {
  const { goBack } = useNavigation();

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    goBack(to);
  }

  return (
    <a
      href={to}
      onClick={onClick}
      aria-label={`Back to ${label}`}
      className="-ms-2 inline-flex min-h-11 min-w-11 items-center gap-0.5 rounded-lg pe-2 text-body text-accent active:opacity-60 motion-safe:transition-opacity"
    >
      <ChevronLeftIcon className="size-6 flex-none" />
      <span>{label}</span>
    </a>
  );
}

/** iOS-style navigation bar: Back on the leading edge, an action trailing. */
export function TopBar({
  back,
  trailing,
}: {
  back?: Back;
  trailing?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-separator/70 bg-canvas pt-safe">
      <div className="mx-auto flex min-h-12 w-full max-w-[40rem] items-center justify-between gap-4 px-page">
        <div className="min-w-0">{back && <BackLink {...back} />}</div>
        <div className="flex-none">{trailing}</div>
      </div>
    </header>
  );
}

export function BarButton({
  href: to,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={to}
      className="-me-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-body text-accent active:opacity-60 motion-safe:transition-opacity"
    >
      {children}
    </a>
  );
}

const tabs = [
  { section: "browse", label: "Browse", to: href.browse(), Icon: BrowseIcon },
  { section: "search", label: "Search", to: href.search(), Icon: SearchIcon },
  {
    section: "favorites",
    label: "Favorites",
    to: href.favorites(),
    Icon: StarIcon,
  },
] as const;

function sectionOf(route: Route) {
  if (route.name === "search" || route.name === "favorites") return route.name;
  return "browse";
}

export function TabBar({ route }: { route: Route }) {
  const section = sectionOf(route);

  return (
    <nav
      aria-label="Tabs"
      className="sticky bottom-0 z-10 border-t border-separator bg-surface pb-safe"
    >
      <ul className="mx-auto flex w-full max-w-[40rem] px-page">
        {tabs.map(({ section: id, label, to, Icon }) => {
          const selected = id === section;
          const atRoot = selected && route.name === id;
          return (
            <li key={id} className="flex-1">
              <a
                href={to}
                aria-current={atRoot ? "page" : selected ? "true" : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-tab active:opacity-60 motion-safe:transition-opacity ${
                  selected
                    ? "font-semibold text-accent"
                    : "font-medium text-secondary"
                }`}
              >
                <Icon className="size-6" filled={selected} />
                <span>{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Main content column; the h1 receives focus after each navigation. */
export function Page({
  title,
  eyebrow,
  size = "large",
  children,
}: {
  title: string;
  eyebrow?: ReactNode;
  size?: "large" | "detail";
  children?: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-[40rem] flex-1 px-page pt-4 pb-10">
      {eyebrow && (
        <p className="mb-1 text-footnote font-medium text-secondary">
          {eyebrow}
        </p>
      )}
      <h1
        tabIndex={-1}
        className={`font-bold tracking-tight text-balance ${
          size === "large" ? "text-large-title" : "text-title"
        }`}
      >
        {title}
      </h1>
      {children}
    </main>
  );
}

export function SwitchRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 px-4 py-2.5">
      <span className="min-w-0">
        <span className="block text-body">{label}</span>
        {description && (
          <span className="block text-footnote text-secondary">
            {description}
          </span>
        )}
      </span>
      <input
        type="checkbox"
        role="switch"
        className="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
