import { cn } from "@/app/lib/utils";

/** The crown coin of Chill Points (Figma 3731:26059), drawn in the text colour. */
const CrownCoin = ({ className }: { className?: string }) => (
	<svg viewBox="0 0 18 18" fill="none" aria-hidden className={cn("size-[1.8rem] shrink-0", className)}>
		<circle cx="9" cy="9" r="6.9" stroke="currentColor" strokeWidth="1.35" />
		<path d="M5.7 6.45 7.425 7.875 9 4.95l1.575 2.925L12.3 6.45l-.75 5.1h-5.1L5.7 6.45Z" fill="currentColor" />
	</svg>
);

export default CrownCoin;
