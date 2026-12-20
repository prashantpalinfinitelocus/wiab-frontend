"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";

import FrostTitle from "@/app/components/FrostTitle/FrostTitle";
import PlateCard from "@/app/components/PlateCard/PlateCard";
import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const heading = asset("/chrome/t-faqs.png");

export type Faq = {
	id: string;
	question: ReactNode;
	answer: ReactNode;
};

const cardShadow = "shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]";

const FaqRow = ({ faq, open, onToggle }: { faq: Faq; open: boolean; onToggle: () => void }) => {
	const answerId = useId();
	return (
		<div className="border-b border-sprite-green/12 last:border-b-0">
			<button
				type="button"
				aria-expanded={open}
				aria-controls={answerId}
				onClick={onToggle}
				className={cn("flex w-full items-center gap-[1.2rem] pt-[1.6rem] text-left transition-[padding] duration-300", open ? "pb-[0.8rem]" : "pb-[1.6rem]")}
			>
				<Text Tag="span" className="min-w-0 flex-1 font-aktiv text-[1.6rem] leading-[2rem] font-bold text-sprite-ink">
					{faq.question}
				</Text>
				<Icon name="chevron-down" className={cn("size-[2rem] text-sprite-ink transition-transform duration-300", open && "rotate-180")} />
			</button>
			{/* Height animates with the grid-rows 0fr → 1fr trick. */}
			<div
				id={answerId}
				inert={!open}
				className={cn("grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
			>
				<div className="min-h-0 overflow-hidden">
					<Text className="pb-[1.6rem] font-aktiv text-[1.2rem] leading-[2rem] font-medium text-sprite-ink/80">{faq.answer}</Text>
				</div>
			</div>
		</div>
	);
};

/** H2 FAQs (Figma 3567:5171): the questions as an accordion on a plated card (the first one open), Still need help,
 * and Contact us. */
const FaqSection = ({ faqs }: { faqs: Faq[] }) => {
	const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);
	return (
		<>
			<FrostTitle src={heading} alt="FAQs" back />
			<div className="flex flex-col gap-[2.4rem]">
				<PlateCard className={cn("px-[1.6rem] py-[0.4rem]", cardShadow)}>
					{faqs.map((faq) => (
						<FaqRow
							key={faq.id}
							faq={faq}
							open={openId === faq.id}
							onToggle={() => setOpenId((current) => (current === faq.id ? null : faq.id))}
						/>
					))}
				</PlateCard>
				<div className={cn("flex items-center gap-[1.2rem] rounded-[2rem] bg-white p-[1.6rem]", cardShadow)}>
					<span className="flex size-[4.8rem] shrink-0 items-center justify-center rounded-full bg-sprite-yellow text-sprite-ink">
						<Icon name="headset" className="size-[2.4rem]" />
					</span>
					<div className="flex min-w-0 flex-col gap-[0.2rem]">
						<Text className="font-aktiv text-[1.6rem] leading-[2.4rem] font-bold text-sprite-ink">Still need help?</Text>
						<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-sprite-ink/80">
							Write to us and we will get back within 48 hours.
						</Text>
					</div>
				</div>
			</div>
			<Link href="/contact" className="flex h-[5.2rem] items-center justify-center rounded-full border-[0.2rem] border-green bg-white px-[2rem]">
				<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2.4rem] font-bold text-sprite-green uppercase">
					Contact us
				</Text>
			</Link>
		</>
	);
};

export default FaqSection;
