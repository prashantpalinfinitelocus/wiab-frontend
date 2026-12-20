import type { Metadata } from "next";

import MediaFooter from "@/app/components/MediaFooter/MediaFooter";
import MediaScrollLol, { type LolVideo } from "@/app/components/MediaScrollLol/MediaScrollLol";
import MediaTruthSpice from "@/app/components/MediaTruthSpice/MediaTruthSpice";
import type { MediaVideoItem } from "@/app/components/MediaVideo/MediaVideo";
import { asset } from "@/app/lib/assets";

const lolFlamingo = asset("/media/lol-flamingo.jpg");
const lolLemur = asset("/media/lol-lemur.jpg");
const lolLion = asset("/media/lol-lion.jpg");
const arshdeepSamreen = asset("/media/truth-spice-arshdeep-samreen.jpg");
const kulluLarissa = asset("/media/truth-spice-kullu-larissa.jpg");
const shrutiShantanu = asset("/media/truth-spice-shruti-shantanu.jpg");

export const metadata: Metadata = { title: "Media" };

// No video files yet: add `src` to each item to make its play button work.
const truthSpiceVideos: MediaVideoItem[] = [
	{ id: "arshdeep-samreen", title: "Truth & Spice: Arshdeep X Samreen", poster: arshdeepSamreen },
	{ id: "kullu-larissa", title: "Truth & Spice: Kullu X Larissa", poster: kulluLarissa },
	{ id: "shruti-shantanu", title: "Truth & Spice: Shruti X Shantanu", poster: shrutiShantanu },
];

const lolVideos: LolVideo[] = [
	{ id: "cab-driver-in-trouble", title: "Cab Driver in trouble", subtitle: "Hindi", poster: lolLemur },
	{ id: "cab-driver", title: "Cab Driver", subtitle: "Hindi", poster: lolFlamingo },
	{ id: "cab-driver-kapil", title: "Cab Driver", subtitle: "Kapil Sharma, Hindi", poster: lolLion },
];

// Placeholder targets until these pages exist.
const footerColumns = [
	[
		{ label: "FAQs", href: "/faqs" },
		{ label: "Terms & Conditions", href: "/terms" },
	],
	[
		{ label: "Privacy Policy", href: "/privacy" },
		{ label: "Sitemap", href: "/sitemap" },
	],
];

/** Media tab (Figma 791:14308). */
export default function MediaPage() {
	return (
		<>
			<div className="relative mx-auto w-[39rem] shrink-0 flex flex-col gap-[1.6rem] pt-[2.4rem] pb-[4.8rem] lg:w-full lg:max-w-[104rem] lg:pt-[16rem]">
				<MediaTruthSpice videos={truthSpiceVideos} />
				<MediaScrollLol videos={lolVideos} />
			</div>
			<MediaFooter columns={footerColumns} className="mt-auto mb-[0.5rem]" />
		</>
	);
}
