import { assetUrl } from "@/app/lib/assets";
import { cn } from "@/app/lib/utils";

/** The Figma icon set (Final Design_WIAB / Icon set, 2411:17541): 24px line icons in `public/icons`. */
export type IconName =
	| "basketball"
	| "bell"
	| "bottle"
	| "buy-now"
	| "calendar"
	| "camera"
	| "check"
	| "chevron-down"
	| "chevron-left"
	| "chevron-right"
	| "chevron-up"
	| "close"
	| "document"
	| "edit"
	| "explore"
	| "facebook"
	| "fire"
	| "gamepad"
	| "gift"
	| "headset"
	| "help"
	| "home"
	| "info"
	| "instagram"
	| "language"
	| "leaderboard"
	| "location"
	| "lock"
	| "log-out"
	| "mail"
	| "menu"
	| "merch"
	| "music"
	| "my-wins"
	| "phone"
	| "points"
	| "preferences"
	| "refresh"
	| "scan"
	| "share"
	| "shopping-bag"
	| "star"
	| "ticket"
	| "timer"
	| "trophy"
	| "user"
	| "video"
	| "x"
	| "youtube";

type IconProps = {
	name: IconName;
	/** Size and colour: `size-[2.4rem] text-white`. The icon is drawn in the text colour. */
	className?: string;
};

/** A set icon in the current text colour: the SVG is a mask over `currentColor`, so one file serves every colour. */
const Icon = ({ name, className }: IconProps) => (
	<span
		aria-hidden
		className={cn("inline-block size-[2.4rem] shrink-0 bg-current", className)}
		style={{
			maskImage: `url(${assetUrl(`/icons/${name}.svg`)})`,
			maskSize: "100% 100%",
			maskRepeat: "no-repeat",
		}}
	/>
);

export default Icon;
