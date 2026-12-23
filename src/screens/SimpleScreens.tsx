import { Page, TopBar } from "../components/Chrome";
import { href } from "../router";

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
