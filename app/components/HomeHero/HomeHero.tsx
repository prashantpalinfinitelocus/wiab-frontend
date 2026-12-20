"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";

import HomeBand from "@/app/components/HomeBand/HomeBand";
import { HERO_KEY, heroSeenScript, markSeen, seenValue } from "@/app/lib/seenOnce";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset, assetUrl } from "@/app/lib/assets";

const heroBottle = asset("/home2/hero-bottle.jpg");
const heroWide = asset("/web/hero-bg.webp");
const prizeHeadphones = asset("/home2/prize-headphones.png");
const prizePass = asset("/home2/prize-pass.png");
const prizeTicket = asset("/home2/prize-ticket.png");
const titleGreet = asset("/home2/title-greet.png");
const sparkle = asset("/home2/title-sparkle.png");
const titleSubscription = asset("/home2/title-subscription.png");
const titleTickets = asset("/home2/title-tickets.png");
const scrollChevrons = asset("/home3/scroll-chevrons.svg");
const titleABottle = asset("/home3/title-a-bottle.webp");
const titleSparkles = asset("/home3/title-sparkles.svg");

type Prize = {
	name: string;
	word: { src: StaticImageData; alt: string; box: [number, number, number, number] };
	prize: { src: StaticImageData; center: [number, number]; size: [number, number]; rotate: number };
	sparkles: [number, number][];
};

// Figma Hero reveal / 1-3 (2806:4946, 2806:5011, 2806:5077), in px from the top of the page (below the status bar).
const prizes: Prize[] = [
	{
		name: "LOLLAPALOOZA",
		word: { src: titleTickets, alt: "tickets", box: [45.5, 102.7, 298.6, 98.2] },
		prize: { src: prizeTicket, center: [195, 277.5], size: [190.1, 151.1], rotate: 8 },
		sparkles: [
			[305.1, 134.4],
			[48.4, 123.8],
		],
	},
	{
		name: "MEET N",
		word: { src: titleGreet, alt: "greet", box: [70.6, 104.6, 249.3, 114.2] },
		prize: { src: prizePass, center: [195, 274.4], size: [87.9, 217.2], rotate: -6 },
		sparkles: [
			[282.6, 131.2],
			[73.9, 172.5],
		],
	},
	{
		name: "SPOTIFY",
		word: { src: titleSubscription, alt: "subscription", box: [3.2, 108.8, 381.2, 91.9] },
		prize: { src: prizeHeadphones, center: [197.9, 250.8], size: [149.1, 190.1], rotate: 6 },
		sparkles: [
			[349.4, 124.4],
			[26, 154.4],
		],
	},
];

/** Scroll, in screen heights, for one step of the reveal (four steps: three prizes, then the zoom). */
const STEP = 0.7;
const STEPS = 4;
/** Where a prize starts: in the neck of the sunk bottle. */
const NECK: [number, number] = [195, 380];
// Hero reveal / 4: the bottle grows until its Sprite logo fills the screen.
const ZOOM = { dx: -472, dy: -933.4, scale: 3.1897 };
const SINK = 130;
/** Fizz bubbles cover the cut: they fade in over the last part of the zoom, play on, then clear. */
const FIZZ = { from: 3.6, start: 0.1, rate: 0.5, hold: 520, fade: 420, clearPx: 140 };

/** The desktop web layout (globals.css --breakpoint-lg). */
const DESKTOP = "(min-width: 1024px)";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** Eased progress of `p` from a to b, 0…1. */
const seg = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));

const rem = (px: number) => `${px / 10}rem`;
const box = ([x, y, w, h]: [number, number, number, number]): CSSProperties => ({
	left: rem(x),
	top: rem(y),
	width: rem(w),
	height: rem(h),
});

type Layers = {
	bottle: HTMLElement | null;
	intro: HTMLElement | null;
	band: HTMLElement | null;
	names: (HTMLElement | null)[];
	words: (HTMLElement | null)[];
	prizes: (HTMLElement | null)[];
	sparkles: (HTMLElement | null)[];
};

const set = (el: HTMLElement | null, transform: string, opacity: number) => {
	if (!el) return;
	el.style.transform = transform;
	el.style.opacity = String(opacity);
};

/** Draws the reveal at progress p (0…4, in steps). Lengths are design px; 1rem = 10px. */
const draw = (layers: Layers, p: number) => {
	const out = seg(p, 0, 0.5);
	set(layers.intro, `translateY(${rem(-300 * out)})`, 1 - out);
	set(layers.band, `translateY(${rem(160 * out)})`, 1 - out);

	const sink = seg(p, 0, 0.6);
	const zoom = seg(p, 3, 3.8);
	const dy = SINK * sink + (ZOOM.dy - SINK) * zoom;
	set(layers.bottle, `translate(${rem(ZOOM.dx * zoom)}, ${rem(dy)}) scale(${1 + (ZOOM.scale - 1) * zoom})`, 1);

	prizes.forEach((prize, k) => {
		const enter = seg(p, k + (k === 0 ? 0.05 : 0), k + 0.5);
		const leave = seg(p, k + 1, k + 1.45);
		set(layers.names[k], `translateX(${rem(-390 * (1 - enter) + 390 * leave)})`, 1 - leave);
		set(layers.words[k], `translateX(${rem(390 * (1 - enter) - 390 * leave)})`, 1 - leave);

		const rise = seg(p, k + 0.1, k + 0.75);
		const [cx, cy] = prize.prize.center;
		const x = NECK[0] + (cx - NECK[0]) * rise;
		const y = NECK[1] + (cy - NECK[1]) * rise + (-250 - cy) * leave;
		const spin = prize.prize.rotate - 360 * (1 - rise) + 360 * leave;
		set(
			layers.prizes[k],
			`translate(${rem(x - cx)}, ${rem(y - cy)}) rotate(${spin}deg) scale(${0.2 + 0.8 * rise})`,
			clamp((p - k - 0.1) / 0.1),
		);
		for (const s of [0, 1]) set(layers.sparkles[k * 2 + s], "none", enter * (1 - leave));
	});
};

/** The title as it lands (A2): "WHAT'S IN" over the outlined "a bottle?", frost sparkles on it. Design px in a 390
 * column, 1rem = 10px. */
const HeroTitle = ({ className }: { className?: string }) => (
	<div className={cn("h-[20rem] origin-[50%_13rem]", className)}>
		<Heading
			Tag="h1"
			className="absolute top-[7.76rem] inset-x-0 text-center font-aktiv text-[4.383rem] leading-[5.61rem] font-black tracking-[-0.03em] text-white [text-shadow:0.2rem_0.3rem_0_#0f489b]"
		>
			WHAT’S IN <span className="sr-only">a bottle?</span>
		</Heading>
		<Image src={titleABottle} alt="" priority sizes="33rem" className="absolute" style={box([33.2, 115.5, 328.8, 74.2])} />
		<Image src={titleSparkles} alt="" className="absolute animate-twinkle motion-reduce:animate-none" style={box([38, 100, 304.7, 96.1])} />
	</div>
);

/** Desktop fold (Figma Web · A1-A3 4227:32972, 4227:34390, 4227:35920): the bottle and ice photo across the full
 * width, the title over the splash and the rewards ticker running edge to edge. The opening plays as on phones; there
 * is no pinned reveal on desktop, so the page scrolls straight on to Welcome back. Scrolling past it counts as having
 * seen the hero, as the reveal does on phones. */
const HeroDesktop = ({ reveal }: { reveal: boolean }) => {
	const ref = useRef<HTMLElement>(null);
	useEffect(() => {
		const el = ref.current;
		if (!reveal || !el) return;
		const seen = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting && entry.boundingClientRect.bottom < 0) {
				markSeen(HERO_KEY);
				seen.disconnect();
			}
		});
		seen.observe(el);
		return () => seen.disconnect();
	}, [reveal]);
	const play = (animation: string) => reveal && cn(animation, "motion-reduce:animate-none");

	return (
		<section
			ref={ref}
			aria-label="What’s in a bottle?"
			className={cn("relative hidden h-[89.2rem] shrink-0 overflow-hidden bg-hero-blue lg:block", reveal && "[html[data-hero-seen]_&]:hidden")}
		>
			<div className="absolute top-[-31rem] left-1/2 w-[max(128rem,100%)] -translate-x-1/2">
				<div className={cn("origin-[50%_70%]", play("animate-hero-burst"))}>
					<Image src={heroWide} alt="" priority sizes="100vw" className="h-auto w-full" />
				</div>
			</div>
			<HeroTitle className={cn("absolute top-[10rem] left-1/2 w-[39rem] -translate-x-1/2", play("animate-hero-land"))} />
			<div className={cn("absolute inset-x-0 top-[53.5rem] h-[20rem]", play("animate-hero-rise"))}>
				<Text Tag="p" className="absolute top-[7.6rem] left-[calc(50%+14.3rem)] font-aktiv text-[1rem] leading-[1.5rem] text-white">
					*T&amp;C apply
				</Text>
				<HomeBand
					words={["Lollapalooza tickets", "Meet n greet", "Spotify subscription", "Lollapalooza tickets", "Meet n greet", "Spotify subscription"]}
					direction="left"
					seconds={30}
					className="absolute top-[9rem] left-[-2.4rem] w-[calc(100%+4.8rem)] -rotate-2"
				/>
			</div>
		</section>
	);
};

type HomeHeroProps = {
	/** false: just the first screen, still (behind the login sheets). */
	reveal?: boolean;
};

/** Fold 1 (Figma 01 Homepage A1 3468:1468, A2 3468:4350, A3 3468:7230) and the Hero reveal on scroll (2806:4945). It
 * opens on the bottle bursting up through the ice (0 to 0.8s), "What's in a bottle?" lands (0.8 to 1.6s), then the
 * rewards ticker and the Scroll to explore cue slide in. Scrolling (or the cue) sinks the
 * bottle and spins the three prizes out of it, then zooms into its logo and cuts, under a burst of fizz, to Welcome
 * back. It plays once per login (app/lib/seenOnce.ts): after it has played out, Home opens on Welcome back, refresh
 * included, until the next login. */
const HomeHero = ({ reveal = true }: HomeHeroProps) => {
	const wrapper = useRef<HTMLDivElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const fizzRef = useRef<HTMLDivElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	const layers = useRef<Layers>({ bottle: null, intro: null, band: null, names: [], words: [], prizes: [], sparkles: [] });

	useLayoutEffect(() => {
		if (!reveal) return;
		const el = wrapper.current;
		const stageEl = stageRef.current;
		const fizz = fizzRef.current;
		const video = videoRef.current;
		const scroller = document.getElementById("page-scroll");
		if (!el || !stageEl || !fizz || !video || !scroller) return;
		// Desktop shows HeroDesktop instead: no pinned reveal there.
		if (window.matchMedia(DESKTOP).matches) return;
		if (seenValue(HERO_KEY)) {
			el.style.display = "none"; // played already this login (client navigation: the pre-paint script didn't run)
			return;
		}

		let frame = 0;
		let fizzFrame = 0;
		// Fizz: idle; fading in with the scroll; playing out after the cut; finished (until back above the zoom).
		let fizzState: "idle" | "in" | "out" | "done" = "idle";
		let cutAt = 0;
		let fizzTimer = 0;
		// A video left on top, even transparent, can swallow touches on phones: hide it whenever it is clear.
		const fizzOpacity = (v: number) => {
			fizz.style.opacity = String(v);
			fizz.style.display = v > 0 ? "block" : "none";
		};
		const playFizz = () => {
			try {
				video.currentTime = FIZZ.start;
			} catch {}
			video.playbackRate = FIZZ.rate;
			video.play().catch(() => {});
		};
		const stopFizz = () => {
			cancelAnimationFrame(fizzFrame);
			fizzFrame = 0;
			clearTimeout(fizzTimer);
			video.pause();
			fizzOpacity(0);
		};
		const cutTop = () => STEPS * STEP * scroller.clientHeight;
		// Once the reveal has played out, the hero leaves the page: Welcome back becomes its top and scrolling up
		// doesn't replay it. It plays again after the next login.
		let collapsed = false;
		const collapse = () => {
			if (collapsed) return;
			collapsed = true;
			markSeen(HERO_KEY);
			document.documentElement.dataset.heroSeen = "1";
			const top = Math.max(0, scroller.scrollTop - cutTop());
			el.style.display = "none";
			scroller.scrollTop = top;
			scroller.removeEventListener("scroll", onScroll);
		};
		const finishFizz = () => {
			fizzState = "done";
			stopFizz();
			collapse();
		};
		const fizzTick = () => {
			fizzFrame = 0;
			if (fizzState !== "out") return;
			const k = Math.max(0, (performance.now() - cutAt - FIZZ.hold) / FIZZ.fade);
			if (k >= 1) {
				finishFizz();
				return;
			}
			const byScroll = 1 - clamp((scroller.scrollTop - cutTop()) / FIZZ.clearPx);
			fizzOpacity(Math.min(1 - k * k, byScroll));
			fizzFrame = requestAnimationFrame(fizzTick);
		};
		const updateFizz = (p: number) => {
			if (p < FIZZ.from) {
				if (fizzState !== "idle") stopFizz();
				fizzState = "idle";
				return;
			}
			if (p < STEPS) {
				if (fizzState === "done" || fizzState === "out") {
					// Coming back up while the fizz plays out: the reveal is over, so the hero goes.
					finishFizz();
					return;
				}
				if (fizzState === "idle") playFizz();
				fizzState = "in";
				const k = (p - FIZZ.from) / (STEPS - FIZZ.from);
				fizzOpacity(Math.min(1, k * (2 - k)));
				return;
			}
			if (fizzState === "idle" || fizzState === "in") {
				if (fizzState === "idle") playFizz();
				fizzState = "out";
				cutAt = performance.now();
				fizzOpacity(1);
				if (!fizzFrame) fizzFrame = requestAnimationFrame(fizzTick);
				// Animation frames pause in a background tab: this makes sure the bubbles never stay on screen.
				clearTimeout(fizzTimer);
				fizzTimer = window.setTimeout(() => {
					if (fizzState === "out") finishFizz();
				}, FIZZ.hold + FIZZ.fade + 150);
			}
		};

		const size = () => el.style.setProperty("--stage", `${scroller.clientHeight}px`);
		const update = () => {
			frame = 0;
			if (collapsed) return;
			const p = scroller.scrollTop / (scroller.clientHeight * STEP);
			// Past the zoom the stage is cut away; Welcome back is already under it at the top of the screen.
			stageEl.style.visibility = p >= STEPS ? "hidden" : "visible";
			draw(layers.current, Math.min(STEPS, Math.max(0, p)));
			updateFizz(p);
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		size();
		update();
		const resize = new ResizeObserver(() => {
			size();
			onScroll();
		});
		resize.observe(scroller);
		scroller.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			scroller.removeEventListener("scroll", onScroll);
			resize.disconnect();
			cancelAnimationFrame(frame);
			stopFizz();
		};
	}, [reveal]);

	const L = layers.current;

	// The opening (A1 to A3) only plays with the hero, so once per login; behind the login sheets the screen is still.
	const play = (animation: string) => reveal && cn(animation, "motion-reduce:animate-none");
	const startReveal = () => {
		const scroller = document.getElementById("page-scroll");
		// To where the first prize has spun up out of the bottle.
		scroller?.scrollBy({ top: scroller.clientHeight * STEP * 0.8, behavior: "smooth" });
	};

	const stage = (
		<div ref={stageRef} className="pointer-events-auto sticky top-0 h-(--stage,100%) min-h-[60rem] w-full overflow-hidden bg-hero-blue">
			<div ref={(el) => void (L.bottle = el)} className="absolute top-[-7.75rem] left-[-1.92rem] h-[91.8rem] w-[42.9rem] origin-top-left will-change-transform">
				{/* A1: the bottle bursts up through the ice with its splash. */}
				<div className={cn("size-full origin-[50%_70%]", play("animate-hero-burst"))}>
					<Image src={heroBottle} alt="" priority sizes="(min-width: 700px) 43rem, 110vw" className="size-full object-cover" />
				</div>
			</div>

			<div ref={(el) => void (L.intro = el)} className="absolute inset-x-0 top-0 will-change-transform">
				{/* A2: "What's in a bottle?" lands over the splash, frost on the letters. */}
				<HeroTitle className={cn("absolute inset-x-0 top-0", play("animate-hero-land"))} />
			</div>

			{prizes.map((prize, k) => (
				<div key={prize.name} aria-hidden={!reveal}>
					<div ref={(el) => void (L.names[k] = el)} className="absolute inset-x-0 top-[7.8rem] opacity-0 will-change-transform">
						<Heading
							Tag="h2"
							className="text-center font-aktiv text-[4.383rem] leading-[5.14rem] font-black tracking-[-0.03em] text-white [text-shadow:0.2rem_0.3rem_0_#0f489b]"
						>
							{prize.name} <span className="sr-only">{prize.word.alt}</span>
						</Heading>
					</div>
					<div ref={(el) => void (L.words[k] = el)} className="absolute inset-0 opacity-0 will-change-transform">
						<Image src={prize.word.src} alt="" sizes="38rem" className="absolute" style={box(prize.word.box)} />
					</div>
					<div
						ref={(el) => void (L.prizes[k] = el)}
						className="absolute opacity-0 drop-shadow-[0_1.4rem_1.4rem_rgba(0,31,115,0.35)] will-change-transform"
						style={{
							left: rem(prize.prize.center[0] - prize.prize.size[0] / 2),
							top: rem(prize.prize.center[1] - prize.prize.size[1] / 2),
							width: rem(prize.prize.size[0]),
							height: rem(prize.prize.size[1]),
						}}
					>
						<Image src={prize.prize.src} alt="" sizes="20rem" className="size-full object-contain" />
					</div>
					{prize.sparkles.map(([x, y], s) => (
						<Image
							key={s}
							ref={(el) => void (L.sparkles[k * 2 + s] = el)}
							src={sparkle}
							alt=""
							className="absolute opacity-0"
							style={box([x, y, 31.2, 31.2])}
						/>
					))}
				</div>
			))}

			{/* A3: the rewards ticker and the cue slide in; scrolling, or a tap on the cue, starts the reveal. */}
			<div ref={(el) => void (L.band = el)} className="absolute inset-x-0 bottom-0 h-[20rem] will-change-transform">
				<div className={cn("absolute inset-0", play("animate-hero-rise"))}>
					<Text Tag="p" className="absolute bottom-[12.4rem] left-[33.8rem] font-aktiv text-[0.8rem] leading-[1.2rem] text-white">
						*T&amp;C apply
					</Text>
					<button
						type="button"
						onClick={startReveal}
						className="absolute bottom-[12.2rem] left-[9.4rem] flex h-[4.4rem] w-[23.2rem] items-center justify-between rounded-full border-[0.12rem] border-white/70 bg-cue-blue/55 pr-[0.6rem] pl-[1.6rem] shadow-[0_0.6rem_1.6rem_rgba(5,46,115,0.3)] backdrop-blur-[1.4rem]"
					>
						<Text Tag="span" className="font-aktiv text-[1.4rem] leading-[1.6rem] font-black tracking-[0.04em] text-white [text-shadow:0_0.1rem_0.8rem_rgba(5,31,102,0.5)]">
							SCROLL TO EXPLORE
						</Text>
						<Image src={scrollChevrons} alt="" className="size-[3rem] animate-bob motion-reduce:animate-none" />
					</button>
					<HomeBand
						words={["Lollapalooza tickets", "Meet n greet", "Spotify subscription"]}
						direction="left"
						seconds={18}
						className="absolute bottom-[7.2rem] left-[-7.9rem] w-[54.8rem] -rotate-2"
					/>
				</div>
			</div>
		</div>
	);

	if (!reveal)
		return (
			<>
				<div className="relative h-full min-h-[60rem] lg:hidden">{stage}</div>
				<HeroDesktop reveal={false} />
			</>
		);

	return (
		<>
			{/* Before first paint: hide the hero if it already played this login, so a refresh never flashes it. */}
			<script dangerouslySetInnerHTML={{ __html: heroSeenScript }} />
			{/* The next fold is pulled up under the last screen of the pin, so the cut lands on it exactly. */}
			<div
				ref={wrapper}
				className="pointer-events-none relative z-20 mb-[calc(-1*var(--stage,100dvh))] shrink-0 lg:hidden [html[data-hero-seen]_&]:hidden"
				style={{ height: `calc(var(--stage, 100dvh) * ${1 + STEPS * STEP})` }}
			>
				{stage}
				<div
					ref={fizzRef}
					aria-hidden
					className="pointer-events-none fixed top-0 left-1/2 z-[25] hidden h-(--stage,100dvh) w-full -translate-x-1/2 overflow-hidden bg-green md:max-w-[39rem]"
				>
					<video
						ref={videoRef}
						src={assetUrl("/home2/fizz.mp4")}
						muted
						playsInline
						preload="auto"
						disablePictureInPicture
						disableRemotePlayback
						className="pointer-events-none size-full scale-115 object-cover"
					/>
				</div>
			</div>
			<HeroDesktop reveal />
		</>
	);
};

export default HomeHero;
