import type { Metadata } from "next";
import Image from "next/image";

import FrostPage from "@/app/components/FrostPage/FrostPage";
import FrostTitle from "@/app/components/FrostTitle/FrostTitle";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const emptyTitle = asset("/chrome/t-nothing-new.png");
const heading = asset("/chrome/t-notifications.png");

export const metadata: Metadata = { title: "Notifications" };

/** Notifications (Figma N2 3678:8433, empty). There is no notifications backend yet, so this is always the empty
 * state; the header bell links here. */
export default function NotificationsPage() {
	return (
		<FrostPage className="gap-[2.4rem]">
			<FrostTitle src={heading} alt="Notifications" back />
			{/* Figma N2: a tall white card on a stack of a green and a yellow card, tipped either way. */}
			<section className="relative isolate mx-[0.4rem] mt-[1.2rem]">
				<span aria-hidden className="absolute inset-0 -z-10 -translate-x-[0.6rem] translate-y-[0.8rem] -rotate-3 rounded-[2.4rem] bg-sprite-green lg:-rotate-[0.8deg]" />
				<span aria-hidden className="absolute inset-0 -z-10 translate-x-[0.4rem] translate-y-[0.6rem] rotate-2 rounded-[2.4rem] bg-yellow lg:rotate-[0.6deg]" />
				<div className="flex min-h-[42rem] flex-col lg:min-h-[36rem] items-center justify-center gap-[1.2rem] rounded-[2.4rem] bg-white px-[2.4rem] py-[3.2rem] text-center shadow-[0_0.8rem_2.4rem_rgba(0,61,31,0.18)]">
					<span className="mb-[1.2rem] flex size-[8rem] items-center justify-center rounded-full bg-yellow text-sprite-ink">
						<Icon name="bell" className="size-[3.2rem]" />
					</span>
					<Heading Tag="h2" className="flex h-[2.8rem] items-center">
						<Image src={emptyTitle} alt="Nothing new yet" style={{ height: `${emptyTitle.height / 30}rem` }} className="w-auto" />
					</Heading>
					<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium text-sprite-ink/80">
						When a reward drops or your bottle fills up, you will hear it here first.
					</Text>
				</div>
			</section>
		</FrostPage>
	);
}
