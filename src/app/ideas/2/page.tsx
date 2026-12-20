import type { Metadata } from "next";
import { Switch } from "../Switch";
import { Street } from "./Street";

export const metadata: Metadata = { title: "Idea 2", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <Switch now={2} />
      <main id="main">
        <Street />
      </main>
    </>
  );
}
