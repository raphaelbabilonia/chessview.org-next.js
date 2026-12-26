import { notFound } from "next/navigation";

// Any address under a language that no other page answers: the localized "not found" page, with the site's header.
export default function MissingPage() {
  notFound();
}
