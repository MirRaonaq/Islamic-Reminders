import type { ReactNode } from "react";

type IconProps = { className?: string };

function Svg({
  children,
  className = "size-6",
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

const categoryGlyphs = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  sunrise: (
    <>
      <path d="M7 17a5 5 0 0 1 10 0" />
      <path d="M2.5 20.5h19M12 3v6M9 6l3-3 3 3M4.2 12.2l1.4 1.4M18.4 13.6l1.4-1.4" />
    </>
  ),
  bath: (
    <>
      <path d="M3.5 12h17v2.5a4.5 4.5 0 0 1-4.5 4.5H8a4.5 4.5 0 0 1-4.5-4.5z" />
      <path d="M6.5 12V6.5a2 2 0 0 1 3.8-.9M7 19l-1 2M17 19l1 2" />
    </>
  ),
  droplet: (
    <path d="M12 3c3.6 4.3 6 7.6 6 10.6a6 6 0 0 1-12 0C6 10.6 8.4 7.3 12 3z" />
  ),
  shirt: (
    <path d="M9 3.5 3.5 6.5l2 4 2.5-1.2V20.5h8V9.3l2.5 1.2 2-4L15 3.5a3 3 0 0 1-6 0z" />
  ),
  door: (
    <>
      <path d="M2.5 21h19M5.5 21V4.5a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5V21" />
      <path d="M5.5 3.5 13 6v15M10.5 13h.01" />
    </>
  ),
  home: (
    <>
      <path d="M3 11 12 4l9 7" />
      <path d="M5.5 9.5V20h13V9.5M10 20v-5h4v5" />
    </>
  ),
  mosque: (
    <>
      <path d="M6 12a6 6 0 0 1 12 0M12 3v3" />
      <path d="M4.5 21v-9h15v9M2.5 21h19M10 21v-3a2 2 0 0 1 4 0v3" />
    </>
  ),
  utensils: (
    <>
      <path d="M5 3v5a2.5 2.5 0 0 0 5 0V3M7.5 3v18" />
      <path d="M18.5 21V3c-2.5 1.2-3.5 4.5-3.5 9h3.5" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  plane: <path d="m3 11.5 18-8-6.5 17-3-7z" />,
  wind: <path d="M3 8.5h11a3 3 0 1 0-3-3M3 12.5h15a3 3 0 1 1-3 3M3 16.5h6" />,
  heart: (
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" />
  ),
  cloud: (
    <path d="M7.5 18.5h9.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.3 3.4 3.4 0 0 0 1.6 6.7z" />
  ),
  book: (
    <>
      <path d="M3 5h6a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H3z" />
      <path d="M21 5h-6a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5H21z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

type Glyph = keyof typeof categoryGlyphs;

const aliases: Record<string, Glyph> = {
  sun: "sun",
  "sun-medium": "sun",
  sunrise: "sunrise",
  "waking-up": "sunrise",
  bath: "bath",
  bathroom: "bath",
  toilet: "bath",
  droplet: "droplet",
  droplets: "droplet",
  water: "droplet",
  wudu: "droplet",
  shirt: "shirt",
  clothes: "shirt",
  "door-open": "door",
  door: "door",
  "door-closed": "door",
  home: "home",
  house: "home",
  mosque: "mosque",
  masjid: "mosque",
  landmark: "mosque",
  building: "mosque",
  utensils: "utensils",
  "utensils-crossed": "utensils",
  food: "utensils",
  moon: "moon",
  "moon-star": "moon",
  bed: "moon",
  plane: "plane",
  route: "plane",
  car: "plane",
  navigation: "plane",
  wind: "wind",
  sneeze: "wind",
  heart: "heart",
  "heart-handshake": "heart",
  cloud: "cloud",
  "cloud-rain": "cloud",
};

/** Subtle category symbol; unknown icon names fall back to an open book. */
export function CategoryIcon({
  name,
  className,
}: IconProps & { name: string }) {
  const glyph = aliases[name.trim().toLowerCase()] ?? "book";
  return <Svg className={className}>{categoryGlyphs[glyph]}</Svg>;
}

type TabIconProps = IconProps & { filled?: boolean };

export function BrowseIcon({ className, filled }: TabIconProps) {
  return (
    <Svg className={className}>
      <g fill={filled ? "currentColor" : "none"}>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </g>
    </Svg>
  );
}

export function SearchIcon({ className, filled }: TabIconProps) {
  return (
    <Svg className={className}>
      <g strokeWidth={filled ? 2.5 : undefined}>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 5 5" />
      </g>
    </Svg>
  );
}

export function StarIcon({ className, filled }: TabIconProps) {
  return (
    <Svg className={className}>
      <path
        fill={filled ? "currentColor" : "none"}
        d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"
      />
    </Svg>
  );
}

export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M15 4.5 7.5 12l7.5 7.5" strokeWidth={2.25} />
    </Svg>
  );
}

export function ChevronRightIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m9 5 7 7-7 7" strokeWidth={2} />
    </Svg>
  );
}

export function ClearIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" />
      <path
        d="m9 9 6 6M15 9l-6 6"
        stroke="var(--app-surface)"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ExternalIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
    </Svg>
  );
}
