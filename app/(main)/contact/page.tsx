import type { Metadata } from "next";

import MenuContactDialog from "@/app/components/MenuContactDialog/MenuContactDialog";

export const metadata: Metadata = { title: "Contact us" };

/** Contact us (Figma M4 3703:12435): the same pop-up the menu opens, as a route (e.g. from FAQs). Closing goes back. */
export default function ContactPage() {
	return <MenuContactDialog />;
}
