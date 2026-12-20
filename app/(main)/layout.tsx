import { Suspense } from "react";

import BottomNav from "@/app/components/BottomNav/BottomNav";
import Header from "@/app/components/Header/Header";
import HeaderWithPoints from "@/app/components/Header/HeaderWithPoints";
import LegalStrip from "@/app/components/LegalStrip/LegalStrip";
import Shell from "@/app/components/Shell/Shell";
import WebFooter from "@/app/components/WebFooter/WebFooter";

/** Shell for every screen (Figma Clear hai / Fresh hai): the page scrolls full-bleed under a floating glass
 * header and a frosted bottom nav; the legal strip sits below the nav. Pages pad themselves clear of both
 * (`pt-header` / `pb-nav`).
 * Desktop (lg, Figma WIAB Web / Desktop flows): the header carries the tabs, so no bottom nav or legal strip; the web
 * footer ends every page. */
export default function MainLayout({ children }: LayoutProps<"/">) {
	return (
		<Shell>
			<div className="relative flex min-h-0 flex-1 flex-col">
				{/* The scrollbar is hidden so it never takes width from the Figma layout. */}
				<main
					id="page-scroll"
					className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
				>
					{children}
					<WebFooter />
				</main>
				<Suspense fallback={<Header />}>
					<HeaderWithPoints />
				</Suspense>
				<footer className="pointer-events-none absolute inset-x-0 bottom-0 z-30 lg:hidden [&>*]:pointer-events-auto">
					<BottomNav />
				</footer>
			</div>
			<LegalStrip className="lg:hidden" />
		</Shell>
	);
}
