import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import SpaceBanners, { type SpaceBanner } from "@/app/components/SpaceBanners/SpaceBanners";
import SpaceRail from "@/app/components/SpaceRail/SpaceRail";
import SpaceUpload from "@/app/components/SpaceUpload/SpaceUpload";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const frost = asset("/pages/frost.webp");
const topBand = asset("/pages/top-band.jpg");

/** A heading drawn in the display face (Refraktiv), exported from Figma: `height` in rem at the 390 frame. */
export type DisplayText = { src: StaticImageData; alt: string; height: number };

export type SpaceGame = { body: string; art: StaticImageData; title: string; href?: string };
export type SpaceVideo = { title: string; by: string; image: StaticImageData; duration?: string };
export type SpacePost = { by: string; likes: string; image: StaticImageData; tall?: boolean };

export type Space = {
	name: string;
	/** Sprite's creatives are in: show the banners, videos, shorts and wall. Until then the space shows its zero
	 * state and only the games you can play. */
	live?: boolean;
	title: DisplayText;
	banners: SpaceBanner[];
	/** Where See all on the games leads (none: this is the games page). */
	allGames?: string;
	games: { heading: DisplayText; items: SpaceGame[] };
	videos?: { heading: DisplayText; items: SpaceVideo[] };
	shorts?: { heading: DisplayText; items: SpaceVideo[] };
	wall?: { heading: DisplayText; posts: SpacePost[] };
};

const ink = "font-aktiv text-green-ink";
const cardShadow = "shadow-[0_1.2rem_3.2rem_-0.6rem_rgba(31,77,153,0.1)]";
const rail = "-mr-[2.4rem] flex gap-[1.2rem] overflow-x-auto pr-[2.4rem] pb-[1.6rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory";

const Display = ({ text, Tag = "h2", className }: { text: DisplayText; Tag?: "h1" | "h2"; className?: string }) => (
	<Heading Tag={Tag} className={className}>
		<Image src={text.src} alt={text.alt} style={{ height: `${text.height}rem` }} className="w-auto" />
	</Heading>
);

const PlayMark = ({ className }: { className?: string }) => (
	<span aria-hidden className={cn("absolute flex items-center justify-center rounded-full border-[0.22rem] border-[#d9d9d9]", className)}>
		<span className="ml-[12%] h-[45%] w-[40%] bg-[#d9d9d9] [clip-path:polygon(0_0,100%_50%,0_100%)]" />
	</span>
);

const Frost = () => (
	<>
		<Image src={frost} alt="" aria-hidden className="pointer-events-none absolute top-0 left-0 h-[6.4rem] w-[5.6rem] opacity-85" />
		<Image src={frost} alt="" aria-hidden className="pointer-events-none absolute right-0 bottom-0 h-[5.1rem] w-[4.5rem] rotate-180 opacity-60" />
	</>
);

const GameCard = ({ game }: { game: SpaceGame }) => (
	<article className={cn("relative flex h-[14.4rem] gap-[1.6rem] overflow-hidden rounded-[2.4rem] glass-card p-[1.6rem]", cardShadow)}>
		<Frost />
		<span className="relative flex size-[11.2rem] shrink-0 items-center justify-center rounded-[2rem] bg-white/50 shadow-[inset_0_0.1rem_0_rgba(255,255,255,0.9)] backdrop-blur-[1.2rem]">
			<Image src={game.art} alt="" sizes="9.2rem" className="size-[9.2rem] object-contain" />
		</span>
		<div className="relative flex min-w-0 flex-1 flex-col justify-center gap-[1rem]">
			<Heading Tag="h3" className="sr-only">
				{game.title}
			</Heading>
			<Text className={cn(ink, "text-[1.2rem] leading-[1.6rem] font-medium")}>{game.body}</Text>
			{game.href ? (
				<Link
					href={game.href}
					className="flex h-[4rem] items-center justify-center rounded-full bg-green-tab font-aktiv text-[1.2rem] leading-[1.56rem] font-bold text-white"
				>
					PLAY NOW<span className="sr-only">: {game.title}</span>
				</Link>
			) : (
				<Text Tag="span" className={cn(ink, "flex h-[4rem] items-center justify-center rounded-full glass-card text-[1.2rem] leading-[1.56rem] font-bold")}>
					COMING SOON
				</Text>
			)}
		</div>
	</article>
);

/** Zero state: what's coming, plus the games that are live now. */
const SpaceZero = ({ space }: { space: Space }) => {
	const live = space.games.items.filter((game) => game.href);
	return (
		<>
			<section className={cn("relative flex flex-col items-center gap-[1.2rem] overflow-hidden rounded-[2.4rem] glass-card px-[2rem] py-[3.2rem] text-center", cardShadow)}>
				<Frost />
				<span className="relative flex size-[6.4rem] items-center justify-center rounded-full bg-white/60 text-green-tab shadow-[inset_0_0.1rem_0_rgba(255,255,255,0.9)]">
					<Icon name="bottle" className="size-[3.2rem]" />
				</span>
				<Heading Tag="h2" className={cn(ink, "relative text-[2rem] leading-[2.6rem] font-black")}>
					Something fresh is on its way
				</Heading>
				<Text className={cn(ink, "relative text-[1.4rem] leading-[2rem] font-medium")}>
					Videos, shorts and fan posts for {space.name} land here soon. Check back to fill your bottle.
				</Text>
			</section>
			{live.length > 0 && (
				<section className="flex flex-col gap-[1.2rem]">
					<Display text={space.games.heading} className="flex h-[3.2rem] items-end" />
					{live.map((game) => (
						<GameCard key={game.title} game={game} />
					))}
				</section>
			)}
		</>
	);
};

/** Everything a live space shows. */
const SpaceContent = ({ space }: { space: Space }) => (
	<>
		<SpaceBanners banners={space.banners} className="-mt-[0.4rem]" />

		<section className="flex flex-col gap-[1.2rem]">
			<div className="flex h-[3.2rem] items-end justify-between">
				<Display text={space.games.heading} className="flex h-[3.2rem] items-end" />
				{space.allGames && (
					<Link href={space.allGames} className="pb-[0.4rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-green-tab">
						See all<span className="sr-only"> games</span>
					</Link>
				)}
			</div>
			{space.games.items.map((game) => (
				<GameCard key={game.title} game={game} />
			))}
		</section>

		{space.videos && (
			<SpaceRail
				heading={<Display text={space.videos.heading} className="flex h-[3.2rem] items-end" />}
				railClassName={cn(rail, "gap-[1.6rem]")}
				gridClassName="flex flex-col items-center gap-[1.6rem] [&>li]:snap-none"
			>
					{space.videos.items.map((video) => (
						<li key={video.title} className="flex w-[30rem] shrink-0 snap-start flex-col gap-[1rem]">
							<div className={cn("relative h-[17rem] overflow-hidden rounded-[2rem]", cardShadow)}>
								<Image src={video.image} alt="" sizes="30rem" className="size-full object-cover" />
								<PlayMark className="top-[5.7rem] left-[12.2rem] size-[5.6rem]" />
								{video.duration && (
									<Text Tag="span" className="absolute right-[1.2rem] bottom-[1.2rem] rounded-full bg-[#002e14] px-[0.8rem] py-[0.4rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-white">
										{video.duration}
									</Text>
								)}
							</div>
							<div className="flex flex-col gap-[0.2rem]">
								<Text className={cn(ink, "text-[1.6rem] leading-[2.08rem] font-bold")}>{video.title}</Text>
								<Text className={cn(ink, "text-[1.2rem] leading-[1.56rem] font-medium")}>{video.by}</Text>
							</div>
						</li>
					))}
			</SpaceRail>
		)}

		{space.shorts && (
			<SpaceRail
				heading={<Display text={space.shorts.heading} className="flex h-[3.2rem] items-end" />}
				railClassName={rail}
				gridClassName="grid grid-cols-2 gap-[1.2rem] [&>li]:w-full"
			>
					{space.shorts.items.map((short) => (
						<li key={short.title} className={cn("relative h-[24.8rem] w-[14rem] shrink-0 snap-start overflow-hidden rounded-[2rem]", cardShadow)}>
							<Image src={short.image} alt="" sizes="14rem" className="size-full object-cover" />
							<span className="absolute inset-x-0 bottom-0 h-[11rem] bg-linear-to-b from-[#001f0d]/0 to-[#001f0d]/85" />
							<PlayMark className="top-[9.6rem] left-[5.32rem] size-[3.36rem]" />
							<div className="absolute inset-x-[1.2rem] bottom-[1.2rem] flex flex-col gap-[0.2rem] font-aktiv text-white">
								<Text className="text-[1.2rem] leading-[1.56rem] font-bold">{short.title}</Text>
								<Text className="text-[1rem] leading-[1.3rem] font-medium">{short.by}</Text>
							</div>
						</li>
					))}
			</SpaceRail>
		)}

		{space.wall && (
			<section className="flex flex-col gap-[1.2rem]">
				<Display text={space.wall.heading} className="flex h-[3.2rem] items-end" />
				<div className="flex gap-[1.2rem]">
					{[0, 1].map((col) => (
						<ul key={col} className="flex flex-1 flex-col gap-[1.2rem]">
							{space.wall!.posts
								.filter((_, i) => i % 2 === col)
								.map((post) => (
									<li
										key={post.by}
										className={cn("relative overflow-hidden rounded-[2rem]", post.tall ? "h-[22rem]" : "h-[17rem]", cardShadow)}
									>
										<Image src={post.image} alt={`Post by ${post.by}`} sizes="16.5rem" className="size-full object-cover" />
										<span className="absolute inset-x-0 bottom-0 h-[7rem] bg-linear-to-b from-[#001f0d]/0 to-[#001f0d]/80" />
										<div className="absolute inset-x-[1.2rem] bottom-[1.2rem] flex items-center justify-between font-aktiv text-[1.2rem] leading-[1.56rem] text-white">
											<Text Tag="span" className="font-bold">
												{post.by}
											</Text>
											<Text Tag="span" className="font-semibold">
												<span aria-hidden className="text-[#ff4d5e]">
													♥
												</span>{" "}
												{post.likes}
												<span className="sr-only"> likes</span>
											</Text>
										</div>
									</li>
								))}
						</ul>
					))}
				</div>
				<div className={cn("relative flex flex-col items-center gap-[1.2rem] overflow-hidden rounded-[2rem] glass-card p-[1.6rem] text-center", cardShadow)}>
					<Frost />
					<div className="relative flex flex-col gap-[0.8rem]">
						<Text className={cn(ink, "text-[1.6rem] leading-[2.08rem] font-bold")}>Get featured on this wall</Text>
						<Text className={cn(ink, "text-[1.2rem] leading-[1.6rem]")}>Post with #SpriteWIAB. Featured posts earn +5 Chill Points.</Text>
					</div>
					{/* TODO: the upload flow; the design has no screens for it yet. */}
					<SpaceUpload />
				</div>
			</section>
		)}
	</>
);

/** Space / Fresh Beats, Fresh Hoops and Fresh Tap (Figma 2566:9394, 2566:8749, 2566:9755): the space's banner, its
 * games, and the videos and fan posts around it. The videos are thumbnails for now: there is nothing to play yet. */
const SpacePage = ({ space }: { space: Space }) => (
	<div className="relative flex min-h-full shrink-0 flex-col overflow-hidden bg-frost-blue bg-[radial-gradient(ellipse_100%_100%_at_50%_50%,white,var(--color-frost-blue))]">
		<div className="absolute inset-x-0 top-0 h-[18rem] overflow-hidden rounded-b-[2.8rem] bg-green-tab lg:h-[26rem] lg:rounded-b-[4rem] shadow-[0_0.6rem_1.8rem_rgba(10,79,181,0.25)]">
			<Image src={topBand} alt="" priority sizes="(min-width: 1024px) 100vw, 39rem" className="absolute inset-x-0 bottom-0 h-[18.4rem] w-full object-cover lg:h-full" />
		</div>

		<div className="relative flex flex-col gap-[2.4rem] px-[2.4rem] pt-[7.4rem] pb-[12rem] lg:mx-auto lg:w-full lg:max-w-[104rem] lg:px-0 lg:pt-[16.4rem] lg:pb-[8rem]">
			<div className="flex flex-col gap-[0.4rem]">
				<nav aria-label="Breadcrumb">
					<ol className="flex gap-[0.6rem] font-aktiv text-[1.2rem] leading-[1.6rem] text-white">
						<li className="font-semibold text-white/80">Explore</li>
						<li aria-hidden className="font-semibold text-white/50">
							/
						</li>
						<li aria-current="page" className="font-bold">
							{space.name}
						</li>
					</ol>
				</nav>
				<Display text={space.title} Tag="h1" className="-ml-[0.4rem] -mt-[0.6rem] h-[5.6rem]" />
			</div>

			{space.live ? <SpaceContent space={space} /> : <SpaceZero space={space} />}
		</div>
	</div>
);

export default SpacePage;
