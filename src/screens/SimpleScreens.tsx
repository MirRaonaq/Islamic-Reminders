import { Page, TopBar } from "../components/Chrome";
import { href } from "../router";

const linkClass =
  "mt-4 inline-flex min-h-11 items-center rounded-lg text-accent underline decoration-accent/40 underline-offset-4";

export function NotFoundScreen() {
  return (
    <>
      <TopBar back={{ to: href.browse(), label: "Browse" }} />
      <Page title="Not found">
        <p className="mt-3 text-secondary">
          This page isn’t available. It may have been moved or renamed.
        </p>
      </Page>
    </>
  );
}

export function ComingSoonScreen({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <>
      <TopBar />
      <Page title={title}>
        <p className="mt-3 text-secondary">{message}</p>
        <a href={href.browse()} className={linkClass}>
          Browse reminders
        </a>
      </Page>
    </>
  );
}
