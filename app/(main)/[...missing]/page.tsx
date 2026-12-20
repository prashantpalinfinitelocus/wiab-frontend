import { notFound } from "next/navigation";

/** Any unknown path inside the site shows Page not found over the home screen, with the header and nav. */
export default function Missing() {
	notFound();
}
