import Image from "next/image";
import Link from "next/link";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const spriteWordmark = asset("/shared/sprite-wordmark.png");

const columns = [
	[
		{ label: "FAQs", href: "/faqs" },
		{ label: "Terms & Conditions", href: "/terms" },
	],
	[
		{ label: "Privacy Policy", href: "/privacy" },
		{ label: "Sitemap", href: "/sitemap" },
	],
];

/** Footer (Figma 2806:7960): black, Sprite, legal links and the campaign disclaimer. Tall enough to clear the
 * floating bottom nav. */
const SiteFooter = ({ className }: { className?: string }) => (
	<footer className={cn("flex h-[31.8rem] shrink-0 flex-col gap-[2.6rem] bg-[#0a0a0a] px-[2.4rem] pt-[4rem]", className)}>
		<Image src={spriteWordmark} alt="Sprite" sizes="8.4rem" className="h-[3rem] w-[8.4rem] object-contain object-left" />
		<nav aria-label="Footer" className="flex gap-[1rem]">
			{columns.map((links, i) => (
				<ul key={i} className={cn("flex flex-col gap-[1rem]", i === 0 ? "w-[18.1rem]" : "w-[7.5rem]")}>
					{links.map((link) => (
						<li key={link.href}>
							<Link href={link.href} className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium whitespace-nowrap text-white">
								{link.label}
							</Link>
						</li>
					))}
				</ul>
			))}
		</nav>
		<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-white/60">
			T&amp;C apply. Carbonated water. Trademark owner: The Coca-Cola Company. Campaign windows and partners proposed,
			subject to confirmation.
		</Text>
	</footer>
);

export default SiteFooter;
