"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { isActive, tabs } from "@/app/components/BottomNav/BottomNav";
import BuyNowTray from "@/app/components/BuyNowTray/BuyNowTray";
import CrownCoin from "@/app/components/CrownCoin/CrownCoin";
import LanguagePicker from "@/app/components/LanguagePicker/LanguagePicker";
import MainMenu from "@/app/components/MainMenu/MainMenu";
import { useHeaderToneOverride, useOpenTray, useTray, type HeaderTone } from "@/app/components/Shell/Shell";
import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const logoGreen = asset("/chrome/sprite-logo-green.png");
const logoWhite = asset("/chrome/sprite-logo-white.png");

type HeaderProps = {
	className?: string;
	/** Chill Points on the chip; null = signed out (the chip becomes Log in); undefined = still loading. */
	points?: number | null;
	/** The player's name and mobile, on the menu's profile card. */
	name?: string;
	mobile?: string;
};

// Nav/Top / Final (Color) 3541:4126: the bar, the bell disc and the menu glyph per colour.
const tones: Record<HeaderTone, { bar: string; bell: string; glyph: string; tab: string; divider: string }> = {
	green: {
		bar: "bg-sprite-green shadow-[0_0.6rem_1.6rem_rgba(0,38,13,0.3)]",
		bell: "bg-white/14 text-white",
		glyph: "text-white",
		tab: "text-white",
		divider: "bg-white/25",
	},
	white: {
		bar: "bg-white shadow-[0_0.6rem_1.6rem_rgba(0,61,31,0.18)]",
		bell: "bg-sprite-green/12 text-sprite-ink",
		glyph: "text-green-ink",
		tab: "text-sprite-ink",
		divider: "bg-sprite-ink/25",
	},
	blue: {
		bar: "bg-sprite-blue shadow-[0_0.6rem_1.6rem_rgba(0,51,115,0.3)]",
		bell: "bg-white/14 text-white",
		glyph: "text-white",
		tab: "text-white",
		divider: "bg-white/25",
	},
};

/** Web/Top Nav centre tabs (Figma 4214:26449): the bottom nav's tabs as pills, the open one Sprite® yellow; Buy now
 * drops the store tray under it, and JIAB sits after a divider. Desktop only. */
const DesktopTabs = ({ tab, divider }: { tab: string; divider: string }) => {
	const pathname = usePathname();
	const { open: trayOpen, toggle: toggleTray } = useTray();
	const pill = (active: boolean) =>
		cn(
			"flex h-[3.1rem] items-center rounded-full px-[2rem] font-aktiv text-[1.2rem] leading-[1.4rem] tracking-[0.04em] whitespace-nowrap transition-colors",
			active ? "bg-sprite-yellow font-bold text-sprite-ink" : cn("font-medium", tab),
		);
	return (
		<nav aria-label="Main" className="hidden items-center gap-[1.6rem] lg:flex">
			{tabs.map((t) =>
				"tray" in t ? (
					<div key={t.label} className="relative">
						<button type="button" data-buy-now aria-expanded={trayOpen} aria-controls="buy-now-tray" onClick={toggleTray} className={pill(trayOpen)}>
							{t.label}
						</button>
						<BuyNowTray className="top-[calc(100%+2.4rem)] left-1/2 -translate-x-1/2 origin-top" />
					</div>
				) : (
					<Link key={t.href} href={t.href} aria-current={!trayOpen && isActive(pathname, t.href) ? "page" : undefined} className={pill(!trayOpen && isActive(pathname, t.href))}>
						{t.label}
					</Link>
				),
			)}
			<span aria-hidden className={cn("h-[3.2rem] w-[0.2rem]", divider)} />
			<Link href="/jiab" className={pill(pathname === "/jiab")}>
				JIAB
			</Link>
		</nav>
	);
};

/** The three-line menu glyph (Figma "hamburger (JIAB)"). */
const MenuGlyph = ({ className }: { className?: string }) => (
	<svg viewBox="0 0 24 17" fill="none" aria-hidden className={className}>
		<path d="M4 2h16M4 8.5h16M4 15.2h16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
	</svg>
);

/** Nav/Top (Figma 3541:4126): menu, Sprite®, the notifications bell, the points chip and the language pill on a
 * floating pill bar. Its colour follows the page (see HeaderTone in Shell). */
const Header = ({ className, points, name, mobile }: HeaderProps) => {
	const [menuOpen, setMenuOpen] = useState(false);
	const openTray = useOpenTray();
	// Green by default (A3 home hero, inner pages); a page switches it with useHeaderTone, e.g. home's green
	// Welcome back fold asks for white (D1 3468:10291).
	const tone = useHeaderToneOverride() ?? "green";
	const style = tones[tone];
	const signedOut = points === null;

	return (
		<>
			<header className={cn("pointer-events-none absolute inset-x-0 top-0 z-30 px-[2rem] lg:top-[6rem] lg:px-[12rem]", className)}>
				<div
					className={cn(
						"pointer-events-auto relative mx-auto flex h-[5.7rem] items-center justify-between rounded-[3.6rem] p-[1.2rem] transition-[background-color,box-shadow] duration-300 lg:h-[7.2rem] lg:max-w-[104rem] lg:px-[2.4rem]",
						style.bar,
					)}
				>
					<div className="flex items-center gap-[1.2rem] lg:gap-[1.6rem]">
						<button
							type="button"
							aria-label={menuOpen ? "Close menu" : "Open menu"}
							aria-expanded={menuOpen}
							onClick={() => setMenuOpen((open) => !open)}
							className={cn("flex size-[2.4rem] items-center justify-center lg:size-[3.1rem]", style.glyph)}
						>
							<MenuGlyph className="h-[1.7rem] w-[2.4rem] lg:h-[2.2rem] lg:w-[3.1rem]" />
						</button>
						<Link href="/" aria-label="Sprite® home" className="flex h-[3.3rem] w-[7.9rem] items-center lg:h-[4.3rem] lg:w-[10.3rem]">
							{tone === "white" ? (
								<Image src={logoGreen} alt="Sprite®" priority sizes="7.1rem" className="h-[3.1rem] w-[7.1rem] object-contain lg:h-[4rem] lg:w-[9.2rem]" />
							) : (
								<Image src={logoWhite} alt="Sprite®" priority sizes="7.9rem" className="size-full object-contain" />
							)}
						</Link>
					</div>

					<DesktopTabs tab={style.tab} divider={style.divider} />

					<div className="flex items-center gap-[0.8rem] lg:gap-[2.4rem]">
						{/* No notifications backend yet, so no unread count. */}
						<Link
							href="/notifications"
							aria-label="Notifications"
							className={cn("flex size-[3.2rem] items-center justify-center rounded-full lg:size-[4.2rem]", style.bell)}
						>
							<Icon name="bell" className="size-[1.8rem] lg:size-[2.3rem]" />
						</Link>
						<Link
							href={signedOut ? "/login" : "/my-wins"}
							aria-label={signedOut ? "Log in" : points === undefined ? "My wins" : `${points} Chill Points, my wins`}
							className="flex h-[3.2rem] min-w-[5.6rem] items-center justify-center gap-[0.4rem] rounded-full bg-sprite-yellow px-[0.8rem] text-sprite-ink lg:h-[4.2rem] lg:min-w-[6.6rem]"
						>
							<CrownCoin className="lg:size-[2.3rem]" />
							<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2rem] font-bold whitespace-nowrap lg:text-[2rem] lg:leading-[2.5rem]">
								{signedOut ? "LOG IN" : (points ?? "")}
							</Text>
						</Link>
						<LanguagePicker />
					</div>
				</div>
			</header>

			<MainMenu
				signedIn={points === undefined ? undefined : !signedOut}
				points={points ?? undefined}
				handle={name}
				mobile={mobile}
				open={menuOpen}
				onClose={() => setMenuOpen(false)}
				onShopNow={() => {
					setMenuOpen(false);
					openTray();
				}}
			/>
		</>
	);
};

export default Header;
