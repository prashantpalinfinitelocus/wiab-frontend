import Link from "next/link";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

/** The food mark (Figma "Group 1638"): a green square with a light dot. */
export const VegMark = ({ className }: { className?: string }) => (
	<span
		role="img"
		aria-label="Vegetarian"
		className={cn("flex size-[0.5rem] shrink-0 items-center justify-center border-[0.05rem] border-green-nav/35 bg-green-nav", className)}
	>
		<span className="size-[60%] rounded-full bg-legal" />
	</span>
);

/** Legal strip (Figma 3716:10565): T&C / Privacy Policy on the left, the trademark line and food mark on the right,
 * under the bottom nav. */
const LegalStrip = ({ className }: { className?: string }) => (
	<div className={cn("flex h-[2rem] shrink-0 items-center justify-between gap-[0.8rem] bg-legal pr-[0.6rem] pl-[0.6rem]", className)}>
		<Text Tag="div" className="shrink-0 font-aktiv text-[0.7rem] leading-[1.4rem] whitespace-pre text-black">
			<Link href="/terms">T&amp;C*</Link>
			{"   |   "}
			<Link href="/privacy">Privacy Policy</Link>
		</Text>
		<div className="flex min-w-0 items-center gap-[0.3rem]">
			<Text className="truncate font-aktiv text-[0.6rem] leading-[0.8rem] text-black">
				CARBONATED WATER. TRADEMARK OWNER: THE COCA-COLA COMPANY.
			</Text>
			<VegMark />
		</div>
	</div>
);

export default LegalStrip;
