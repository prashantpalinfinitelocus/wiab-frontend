"use client";

import { useEffect, useState } from "react";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

export type SpaceTab = { id: string; label: string };

type SpaceTabsProps = {
	/** Each tab jumps to the section with its `id`. */
	tabs: SpaceTab[];
	className?: string;
};

/** Wristband tabs (Figma 3669:300962): jump to a section of the space; the tab of the section in view is the yellow
 * wristband with its snap, the others are glass. */
const SpaceTabs = ({ tabs, className }: SpaceTabsProps) => {
	const [active, setActive] = useState(tabs[0]?.id);

	useEffect(() => {
		const root = document.getElementById("page-scroll");
		const sections = tabs.map((tab) => document.getElementById(tab.id)).filter((el): el is HTMLElement => !!el);
		if (!root || !sections.length) return;
		// The section crossing the upper third of the screen is the one in view.
		const observer = new IntersectionObserver(
			(entries) => {
				const hit = entries.find((entry) => entry.isIntersecting);
				if (hit) setActive(hit.target.id);
			},
			{ root, rootMargin: "-30% 0px -60% 0px" },
		);
		sections.forEach((section) => observer.observe(section));
		return () => observer.disconnect();
	}, [tabs]);

	return (
		<nav aria-label="On this page" className={cn("flex gap-[0.8rem]", className)}>
			{tabs.map((tab) => {
				const on = tab.id === active;
				return (
					<a
						key={tab.id}
						href={`#${tab.id}`}
						aria-current={on ? "location" : undefined}
						onClick={(event) => {
							event.preventDefault();
							setActive(tab.id);
							document.getElementById(tab.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
						}}
						className={cn(
							"flex h-[3.6rem] items-center gap-[0.6rem] rounded-full px-[1.6rem] transition-colors",
							on
								? "bg-sprite-yellow text-sprite-ink shadow-[0_0.6rem_1.6rem_rgba(0,26,13,0.35)]"
								: "border border-white/40 bg-white/16 text-white backdrop-blur-[1rem]",
						)}
					>
						{on && <span aria-hidden className="size-[0.7rem] rounded-full bg-sprite-green" />}
						<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold tracking-[0.04em] uppercase">
							{tab.label}
						</Text>
					</a>
				);
			})}
		</nav>
	);
};

export default SpaceTabs;
