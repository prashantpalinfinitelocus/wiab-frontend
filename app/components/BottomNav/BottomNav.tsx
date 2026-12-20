"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import BuyNowTray from "@/app/components/BuyNowTray/BuyNowTray";
import { useTray } from "@/app/components/Shell/Shell";
import { usePrefetch } from "@/app/lib/usePrefetch";
import { cn } from "@/app/lib/utils";
import Icon, { type IconName } from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const jiabMascot = asset("/chrome/jiab-mascot.png");

export type Tab = { label: string; icon: IconName } & ({ href: string } | { tray: true });

export const tabs: Tab[] = [
	{ href: "/", label: "HOME", icon: "home" },
	{ href: "/my-wins", label: "MY WINS", icon: "my-wins" },
	{ href: "/leaderboard", label: "LEADERBOARD", icon: "leaderboard" },
	{ tray: true, label: "BUY NOW", icon: "shopping-bag" },
];

const tabHrefs = tabs.flatMap((tab) => ("href" in tab ? [tab.href] : []));

// Login and sign up are sheets over the home screen, so Home stays the active tab.
const homePaths = ["/", "/login", "/login/otp", "/signup"];

export const isActive = (pathname: string, href: string) =>
	href === "/" ? homePaths.includes(pathname) : pathname === href || pathname.startsWith(`${href}/`);

const tabClassName = (active: boolean) =>
	cn(
		"flex h-[4.8rem] min-w-0 flex-1 flex-col items-center justify-center gap-[0.4rem] rounded-[2rem] transition-colors",
		active ? "bg-sprite-green text-white shadow-[0_0.2rem_0.8rem_rgba(10,77,38,0.25)]" : "text-sprite-ink",
	);

const Label = ({ active, children }: { active: boolean; children: string }) => (
	<Text
		Tag="span"
		className={cn(
			"font-aktiv text-[0.8rem] leading-[0.94rem] tracking-[0.04em] whitespace-nowrap",
			active ? "font-bold" : "font-medium",
		)}
	>
		{children}
	</Text>
);

/** Nav/Bottom (Figma 3541:4547, White): white tab bar, the open tab a green pill; Buy now opens the store tray, and
 * after a divider JIAB (Sprite Joke in a Bottle) opens the partner site signed in. */
const BottomNav = ({ className }: { className?: string }) => {
	const pathname = usePathname();
	const { open: trayOpen, toggle: toggleTray } = useTray();
	// The tapped tab turns green on the tap, not when its page arrives; it lapses once the path changes.
	const [tapped, setTapped] = useState<{ href: string; from: string } | null>(null);
	const pending = tapped?.from === pathname ? tapped.href : null;
	usePrefetch(tabHrefs);

	return (
		<div className="relative">
			{/* The tray rises from BUY NOW, 1rem above the bar. */}
			<BuyNowTray className="bottom-[calc(100%+1.6rem)] left-[2.9rem]" />
			<nav
				aria-label="Main"
				className={cn(
					"flex h-[6.4rem] items-center gap-[0.4rem] rounded-t-[2.4rem] bg-white p-[0.8rem] shadow-[0_0.6rem_1.6rem_rgba(0,61,31,0.22)]",
					className,
				)}
			>
				{tabs.map((tab) => {
					if ("tray" in tab) {
						return (
							<button
								key={tab.label}
								type="button"
								data-buy-now
								aria-expanded={trayOpen}
								aria-controls="buy-now-tray"
								onClick={toggleTray}
								className={tabClassName(trayOpen)}
							>
								<Icon name={tab.icon} className="size-[2rem]" />
								<Label active={trayOpen}>{tab.label}</Label>
							</button>
						);
					}
					const active = !trayOpen && (pending ? pending === tab.href : isActive(pathname, tab.href));
					return (
						<Link
							key={tab.href}
							href={tab.href}
							onClick={() => setTapped({ href: tab.href, from: pathname })}
							aria-current={active ? "page" : undefined}
							className={tabClassName(active)}
						>
							<Icon name={tab.icon} className="size-[2rem]" />
							<Label active={active}>{tab.label}</Label>
						</Link>
					);
				})}
				<span aria-hidden className="flex h-[4.8rem] w-px shrink-0 items-center">
					<span className="h-[2.8rem] w-px bg-sprite-ink/25" />
				</span>
				{/* JIAB opens inside this site (app/(main)/jiab); the page frames /go/jiab, so prefetching it mints no token. */}
				<Link
					href="/jiab"
					className="flex h-[4.8rem] w-[4.5rem] shrink-0 flex-col items-center justify-center gap-[0.1rem] text-sprite-ink"
				>
					<Image src={jiabMascot} alt="" sizes="1.6rem" className="h-[2.4rem] w-[1.52rem]" />
					<Text Tag="span" className="font-aktiv text-[0.8rem] leading-[1.02rem] font-medium tracking-[0.04em]">
						JIAB
					</Text>
				</Link>
			</nav>
		</div>
	);
};

export default BottomNav;
