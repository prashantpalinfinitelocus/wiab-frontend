import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import { asset } from "@/app/lib/assets";

const plate = asset("/chrome/plate-condensation.webp");

type Tilt = { x: string; y: string; rotate: string };

type PlateCardProps = {
	className?: string;
	/** Classes of the plates' shared corner radius (the card's), e.g. `rounded-[2.8rem]`. */
	radiusClassName?: string;
	/** Yellow plate offset and turn (clockwise). */
	yellow?: Tilt;
	/** Green condensation plate offset and turn (clockwise). */
	green?: Tilt;
	Tag?: "div" | "section" | "article";
	children: ReactNode;
};

const plateBase = "pointer-events-none absolute inset-0 -z-10";

/** A white card on two tilted plates, Sprite yellow peeking out to the right and green condensation to the left
 * (Figma "plate / Sprite yellow", "plate / green condensation" on the final flows' cards and pop-ups). The card's own
 * look (white, padding, shadow) comes from `className`. */
const PlateCard = ({
	className,
	radiusClassName = "rounded-[2rem]",
	yellow = { x: "0.6rem", y: "0.85rem", rotate: "1.2deg" },
	green = { x: "-0.35rem", y: "0.6rem", rotate: "-1deg" },
	Tag = "div",
	children,
}: PlateCardProps) => (
	<Tag className="relative isolate">
		<span
			aria-hidden
			className={cn(plateBase, radiusClassName, "bg-sprite-yellow")}
			style={{ transform: `translate(${yellow.x}, ${yellow.y}) rotate(${yellow.rotate})` }}
		/>
		<span
			aria-hidden
			className={cn(plateBase, radiusClassName, "bg-sprite-green bg-cover bg-center")}
			style={
				{
					transform: `translate(${green.x}, ${green.y}) rotate(${green.rotate})`,
					backgroundImage: `url(${plate.src})`,
				} as CSSProperties
			}
		/>
		<div className={cn("relative bg-white", radiusClassName, className)}>{children}</div>
	</Tag>
);

export default PlateCard;
