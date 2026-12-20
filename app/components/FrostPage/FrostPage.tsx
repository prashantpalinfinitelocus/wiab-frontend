import Image from "next/image";
import type { ReactNode } from "react";

import FizzBubbles from "@/app/components/FizzBubbles/FizzBubbles";
import { cn } from "@/app/lib/utils";
import { asset } from "@/app/lib/assets";

const condensation = asset("/chrome/band-condensation.webp");
const frostBg = asset("/chrome/frost-bg.webp");
const iceCube = asset("/chrome/ice-cube.webp");

type FrostPageProps = {
	/** Height of the green band behind the header, e.g. `h-[13rem]` with the My wins / Profile toggle on it. */
	bandClassName?: string;
	/** Things that sit on the band, under the header (the My wins / Profile toggle). */
	band?: ReactNode;
	className?: string;
	children: ReactNode;
};

/** The inner pages' backdrop (Figma PA0 3805:27888, LB3 3701:8932, H1 3567:5046): a green condensation band with a
 * yellow bottom line under the floating header, an ice cube on its edge, and the pale frost page below. Content starts
 * 2.4rem under the band by default (`className` sets the padding and gap). Fizz bubbles float over it, tap to pop. */
/** Desktop (Figma Web/Top Band 4204:26653, LB3 4214:26449): a 172 band under the nav, and the content in the centred
 * 1040 column, 40 under the band. A page's own lg: classes win. */
const desktopBand = "lg:h-[17.2rem] lg:rounded-b-[4rem]";
const desktopColumn = "lg:mx-auto lg:w-full lg:max-w-[104rem] lg:px-0 lg:pt-[21.2rem] lg:pb-[8rem]";

const FrostPage = ({ bandClassName = "h-[8.2rem]", band, className, children }: FrostPageProps) => (
	<div className="relative flex min-h-full shrink-0 flex-col overflow-hidden bg-white">
		{/* Final flows (15 Dec): the frost image at 64% over white, a paler, fresher page than the full-strength blue. */}
		<Image src={frostBg} alt="" priority sizes="(min-width: 1024px) 100vw, 39rem" className="pointer-events-none absolute inset-0 size-full object-cover object-top opacity-64" />
		<div
			className={cn(
				"absolute inset-x-0 top-0 overflow-hidden rounded-b-[2.8rem] border-b-[0.4rem] border-sprite-yellow bg-sprite-green shadow-[0_0.6rem_1.6rem_rgba(0,64,26,0.25)]",
				desktopBand,
				bandClassName,
			)}
		>
			<Image src={condensation} alt="" priority sizes="(min-width: 1024px) 100vw, 40rem" className="absolute top-0 left-0 h-auto w-[39.7rem] max-w-none lg:w-full" />
			<span aria-hidden className="absolute inset-0 bg-linear-to-b from-band-shade/85 to-band-shade-low/70 to-60% opacity-50" />
		</div>
		<Image src={iceCube} alt="" sizes="6.6rem" className="pointer-events-none absolute top-[4rem] right-[-2.3rem] z-[1] size-[6.6rem] lg:top-[19.4rem] lg:right-[-5.3rem] lg:size-[12.5rem]" />
		{band}
		<div className={cn("relative flex flex-1 flex-col gap-[1.6rem] px-[2.4rem] pt-[10.6rem] pb-[10.4rem]", desktopColumn, className)}>{children}</div>
		<FizzBubbles />
	</div>
);

export default FrostPage;
