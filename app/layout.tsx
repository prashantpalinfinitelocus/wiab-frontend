import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import Script from "next/script";
import "./globals.css";

import { GA_MEASUREMENT_ID } from "@/app/lib/analytics";

import OfflineDialog from "@/app/components/OfflineDialog/OfflineDialog";

const hanken = Hanken_Grotesk({
	subsets: ["latin"],
	style: ["normal", "italic"],
	variable: "--font-hanken-grotesk",
});

export const metadata: Metadata = {
	title: "Sprite",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		// suppressHydrationWarning: the home hero script adds a class to <html> before React hydrates.
		<html lang="en" className={`${hanken.variable} h-full antialiased`} suppressHydrationWarning>
			{/* Mobile frame: full width on phones, a centred 39rem column on tablets; full width on desktop (lg).
			 * Locked to the screen height: the page itself never scrolls (layouts
			 * scroll their own content area). */}
			<body className="mx-auto flex h-dvh w-full max-w-[39rem] flex-col overflow-hidden md:shadow-[0_0_4rem_rgba(0,0,0,0.12)] lg:max-w-none lg:shadow-none">
				{children}
				<OfflineDialog />
				{GA_MEASUREMENT_ID && (
					<>
						<Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
						<Script id="gtag-init" strategy="afterInteractive">
							{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{send_page_view:false});`}
						</Script>
					</>
				)}
			</body>
		</html>
	);
}
