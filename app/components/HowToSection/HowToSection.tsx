import Image, { type StaticImageData } from "next/image";

import FrostTitle from "@/app/components/FrostTitle/FrostTitle";
import PlateCard from "@/app/components/PlateCard/PlateCard";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const n1 = asset("/chrome/n-1.png");
const n2 = asset("/chrome/n-2.png");
const n3 = asset("/chrome/n-3.png");
const n4 = asset("/chrome/n-4.png");
const heading = asset("/chrome/t-how-it-works.png");

export type HowToStep = {
	title: string;
	body: string;
};

// Step numbers in the display face (Refraktiv), Figma exports at 3x.
const numbers: StaticImageData[] = [n1, n2, n3, n4];

/** H1 How it works (Figma 3567:5046): a line of intro and the numbered steps on a plated card. */
const HowToSection = ({ intro, steps }: { intro: string; steps: HowToStep[] }) => (
	<>
		<FrostTitle src={heading} alt="How it works" back />
		<Text className="font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-sprite-ink">{intro}</Text>
		<PlateCard Tag="section" className="px-[1.6rem] py-[0.8rem] shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]">
			<ol>
				{steps.map((step, i) => (
					<li key={step.title} className="flex items-start gap-[1.6rem] border-b border-sprite-green/12 py-[1.6rem] last:border-b-0">
						<span className="flex size-[4rem] shrink-0 items-center justify-center rounded-full bg-sprite-yellow">
							{numbers[i] ? (
								<Image src={numbers[i]} alt={String(i + 1)} style={{ height: `${numbers[i].height / 30}rem` }} className="w-auto" />
							) : (
								<Text Tag="span" className="font-aktiv text-[2rem] leading-[2.4rem] font-bold text-sprite-ink italic">
									{i + 1}
								</Text>
							)}
						</span>
						<div className="flex min-w-0 flex-col gap-[0.4rem]">
							<Heading Tag="h2" className="font-aktiv text-[1.6rem] leading-[2rem] font-bold text-sprite-ink">
								{step.title}
							</Heading>
							<Text className="font-aktiv text-[1.2rem] leading-[2rem] font-medium text-sprite-ink/80">{step.body}</Text>
						</div>
					</li>
				))}
			</ol>
		</PlateCard>
	</>
);

export default HowToSection;
