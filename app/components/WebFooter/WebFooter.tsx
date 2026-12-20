import Link from "next/link";

import { VegMark } from "@/app/components/LegalStrip/LegalStrip";
import { cn } from "@/app/lib/utils";
import Icon, { type IconName } from "@/app/ui/Icon";
import Text from "@/app/ui/Text";

const socials: { label: string; href: string; icon: IconName }[] = [
	{ label: "Sprite® on Facebook", href: "https://www.facebook.com/SpriteIndia", icon: "facebook" },
	{ label: "Sprite® on Instagram", href: "https://www.instagram.com/sprite", icon: "instagram" },
	{ label: "Sprite® on YouTube", href: "https://www.youtube.com/sprite", icon: "youtube" },
];

/** Web/Footer (Figma 4192:24909): socials, copyright, T&C | Privacy Policy and the trademark line with the food mark,
 * centred on frosted white at the end of every desktop page. Desktop only: phones have the legal strip. */
const WebFooter = ({ className }: { className?: string }) => (
	<footer className={cn("hidden shrink-0 flex-col items-center gap-[2.4rem] bg-white/72 pt-[3.2rem] pb-[3.2rem] text-sprite-ink lg:flex", className)}>
		<ul className="flex items-center gap-[1.6rem]">
			{socials.map((s) => (
				<li key={s.icon}>
					<a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex size-[2.7rem] items-center justify-center">
						<Icon name={s.icon} className="size-[2.4rem]" />
					</a>
				</li>
			))}
		</ul>
		<div className="flex flex-col items-center gap-[0.8rem]">
			<Text className="font-aktiv text-[1rem] leading-[1.3rem]">© 2026 Sprite®. All Rights Reserved.</Text>
			<Text Tag="div" className="font-aktiv text-[1rem] leading-[1.3rem] font-bold">
				<Link href="/terms" className="underline">
					T&amp;C
				</Link>
				{" | "}
				<Link href="/privacy" className="underline">
					Privacy Policy
				</Link>
			</Text>
			<div className="flex items-center gap-[0.4rem]">
				<VegMark className="size-[1.4rem]" />
				<Text className="font-aktiv text-[1rem] leading-[1.3rem]">CARBONATED WATER. TRADEMARK OWNER: THE COCA-COLA COMPANY.</Text>
			</div>
		</div>
	</footer>
);

export default WebFooter;
