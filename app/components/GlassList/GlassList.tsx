import Image from "next/image";
import type { ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import { asset } from "@/app/lib/assets";

const frost = asset("/pages/frost.webp");

/** A frosted glass list (Figma "reward list (glass)", "table", "menu list"): frost in two corners shows through
 * 1px gaps between `glass-row` rows. */
const GlassList = ({ className, children, Tag = "div" }: { className?: string; children: ReactNode; Tag?: "div" | "ul" | "ol" }) => (
	<Tag className={cn("relative flex flex-col gap-px overflow-hidden rounded-[2.4rem] glass-shadow", className)}>
		<Image src={frost} alt="" aria-hidden className="pointer-events-none absolute top-0 left-0 h-[14.8rem] w-[13rem] opacity-85" />
		<Image
			src={frost}
			alt=""
			aria-hidden
			className="pointer-events-none absolute right-0 bottom-0 h-[11.9rem] w-[10.4rem] rotate-180 opacity-60"
		/>
		{children}
	</Tag>
);

export default GlassList;
