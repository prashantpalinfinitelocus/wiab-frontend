import Image from "next/image";
import Link from "next/link";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const spriteLogo = asset("/media/footer-sprite-logo.png");

type FooterLink = { label: string; href: string };

type MediaFooterProps = {
	/** Two columns of links. */
	columns: FooterLink[][];
	className?: string;
};

/** MW/Footer (Figma 665:1943): black footer with logo, links and legal copy. */
const MediaFooter = ({ columns, className }: MediaFooterProps) => {
	const content = (
		<>
			<div className="relative h-[3rem] w-[8.4rem] overflow-hidden">
				<Image src={spriteLogo} alt="Sprite" sizes="8.4rem" className="absolute top-[-2.25%] left-0 h-[104.43%] w-full max-w-none" />
			</div>
			<nav aria-label="Footer" className="mt-[2.6rem] flex h-[5.8rem] w-[26.6rem] gap-[1rem]">
				{columns.map((column, i) => (
					<ul key={i} className={cn("flex flex-col gap-[1rem]", i === 0 ? "min-w-0 flex-1" : "w-[7.5rem] shrink-0")}>
						{column.map((link) => (
							<li key={link.label}>
								<Link href={link.href}>
									<Text Tag="span" className="text-[1.2rem] leading-[1.6rem] font-medium text-white">
										{link.label}
									</Text>
								</Link>
							</li>
						))}
					</ul>
				))}
			</nav>
			<Text className="mt-[1rem] w-[34.2rem] text-[1.2rem] leading-[1.6rem] font-medium text-white/60">
				T&amp;C apply. Carbonated water. Trademark owner: The Coca-Cola Company. Campaign windows and partners
				proposed, subject to confirmation.
			</Text>
		</>
	);
	return (
		<footer className={cn("bg-ink", className)}>
			<div className="h-[23.2rem] px-[2.4rem] pt-[4rem]">{content}</div>
		</footer>
	);
};

export default MediaFooter;
