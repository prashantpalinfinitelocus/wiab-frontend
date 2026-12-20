"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

type SpaceRailProps = {
	/** The section heading (a display image). */
	heading: ReactNode;
	/** The rail's items, each an <li>. */
	children: ReactNode;
	/** Classes for the rail when it is a scrolling row. */
	railClassName: string;
	/** Classes for the list when everything is shown. */
	gridClassName: string;
	className?: string;
};

/** A space section whose items scroll sideways in a rail; See all opens them out into a grid, Show less folds them
 * back into the rail. */
const SpaceRail = ({ heading, children, railClassName, gridClassName, className }: SpaceRailProps) => {
	const [all, setAll] = useState(false);
	return (
		<section className={cn("flex flex-col gap-[1.2rem]", className)}>
			<div className="flex h-[3.2rem] items-end justify-between">
				{heading}
				<button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} className="pb-[0.4rem]">
					<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-green-tab">
						{all ? "Show less" : "See all"}
					</Text>
				</button>
			</div>
			<ul className={all ? gridClassName : railClassName}>{children}</ul>
		</section>
	);
};

export default SpaceRail;
