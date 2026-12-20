import type { BeatsSpace } from "@/app/components/SpaceBeats/SpaceBeats";
import type { Space } from "@/app/components/SpacePage/SpacePage";
import { asset } from "@/app/lib/assets";

const dropMeet = asset("/spaces/beats/drop-meet.webp");
const dropSpotify = asset("/spaces/beats/drop-spotify.webp");
const dropTickets = asset("/spaces/beats/drop-tickets.webp");
const vDecks = asset("/spaces/beats/v-decks.webp");
const vFrontRow = asset("/spaces/beats/v-front-row.webp");
const vMainStage = asset("/spaces/beats/v-main-stage.webp");
const bannerBeats = asset("/spaces/banner-beats.jpg");
const bannerHoops = asset("/spaces/banner-hoops.jpg");
const bannerTap = asset("/spaces/banner-tap.jpg");
const iceBasketball = asset("/spaces/ice-basketball.png");
const iceMusic = asset("/spaces/ice-music.png");
const sAllGames = asset("/spaces/s-all-games.png");
const sExperience = asset("/spaces/s-experience.png");
const sHighlights = asset("/spaces/s-highlights.png");
const sQuickShots = asset("/spaces/s-quick-shots.png");
const sYourMoves = asset("/spaces/s-your-moves.png");
const shortFrontRow = asset("/spaces/s-front-row.jpg");
const shortSingAlong = asset("/spaces/s-sing-along.jpg");
const tHoops = asset("/spaces/t-hoops.png");
const tTap = asset("/spaces/t-tap.png");
const uHLoka = asset("/spaces/u-h-loka.jpg");
const uHPixel = asset("/spaces/u-h-pixel.jpg");
const uHRahul = asset("/spaces/u-h-rahul.jpg");
const uHSpice = asset("/spaces/u-h-spice.jpg");
const vCrowdcam = asset("/spaces/v-crowdcam.jpg");
const vDiaries = asset("/spaces/v-diaries.jpg");
const vRookie = asset("/spaces/v-rookie.jpg");

// Display headings are Figma renders at 3x: height in rem = px / 30.
const section = (src: Space["title"]["src"], alt: string) => ({ src, alt, height: src.height / 30 });

/** The Explore spaces still on the first layout (Fresh Hoops, Figma 2566:8749) and the games page (2566:9755). Copy, videos and posts are the
 * design's placeholders until the content feed exists. */
export const spaces = {
	"fresh-hoops": {
		name: "Fresh Hoops",
		title: section(tHoops, "Fresh Hoops"),
		banners: [
			{ src: bannerHoops, alt: "Sprite on the court" },
			{ src: bannerBeats, alt: "Fresh Beats: Sprite at Lollapalooza India", href: "/spaces/fresh-beats" },
			{ src: bannerTap, alt: "Fresh Tap is live", href: "/games" },
		],
		allGames: "/games",
		games: {
			heading: section(sExperience, "Experience now"),
			items: [{ title: "Court Anywhere", art: iceBasketball, body: "Sink as many shots as you can in 60 seconds. Every basket adds Chill Points." }],
		},
		videos: {
			heading: section(sHighlights, "Games highlights"),
			items: [
				{ title: "Street court finals", by: "@hoopsdelhi", image: vDiaries, duration: "4:32" },
				{ title: "Rookie to pro in a week", by: "@spice_stories", image: vRookie, duration: "4:32" },
				{ title: "Court tour, Mumbai", by: "@pixel_prince", image: vCrowdcam, duration: "4:32" },
			],
		},
		shorts: {
			heading: section(sQuickShots, "Quick shots"),
			items: [
				{ title: "No-look pass", by: "@rahulb", image: shortFrontRow },
				{ title: "Half-court buzzer", by: "@gamervishal", image: shortSingAlong },
				{ title: "Crossover drill", by: "@loka.live", image: uHLoka },
			],
		},
		wall: {
			heading: section(sYourMoves, "Your moves"),
			posts: [
				{ by: "@rahulb", likes: "1.2k", image: uHRahul, tall: true },
				{ by: "@spice_stories", likes: "860", image: uHSpice },
				{ by: "@pixel_prince", likes: "640", image: uHPixel },
				{ by: "@loka.live", likes: "410", image: uHLoka, tall: true },
			],
		},
	},
} satisfies Record<string, Space>;

/** Sprite's Instagram, where the social drops are entered. */
const INSTAGRAM = "https://www.instagram.com/sprite";

/** Fresh Beats, the Lollapalooza space v2 (Figma 3669:300870). Per the 15 Dec decisions there is no upload yet: From the
 * crowd shows the design's photos as still images. */
export const freshBeats: BeatsSpace = {
	id: "fresh-beats",
	name: "Fresh Beats",
	intro: "Experience Lollapalooza India the Sprite® way. Scroll to catch the drops, play Fresh Tap and win your shot at tickets.",
	event: { label: "Lolla week", dates: "23 to 24 Jan 2027", venue: "Mahalaxmi Race Course, Mumbai", startsOn: "2027-01-23T12:00:00+05:30" },
	// Active drop states (Figma 3630:7138), first in view first.
	drops: [
		{
			id: "meet",
			title: "Meet & greet with Sharvari",
			body: "Meet her backstage at Lolla. This one runs on Instagram: follow, post your Sprite® moment and you are in the draw.",
			art: { src: dropMeet, box: [12.12, 20], render: [-1.45, 0, 15.03, 21.82] },
			entry: { kind: "link", label: "Enter on Instagram", href: INSTAGRAM, note: "Opens Instagram in a new tab" },
		},
		{
			id: "tickets",
			title: "Lollapalooza India tickets",
			body: "Two-day passes for you and a friend. Entry runs on Instagram.",
			art: { src: dropTickets, box: [16.3, 23], render: [-1.78, -0.89, 19.86, 26.53] },
			// TODO: platform and link to be confirmed (Figma: placeholder link-out).
			entry: { kind: "link", label: "Enter on Instagram", href: INSTAGRAM, note: "Opens Instagram in a new tab" },
		},
		{
			id: "spotify",
			title: "Spotify Premium, 3 months",
			body: "Earned right here. Your Chill Points put you in the daily draw, nothing else to do.",
			art: { src: dropSpotify, box: [10, 22.6], render: [0, 0, 10, 22.6] },
			entry: { kind: "auto", label: "You are in the draw" },
		},
	],
	play: {
		body: "Tap only what the rule says, before the bubble pops. One round a day earns points.",
		steps: ["Read the rule", "Tap the match", "Bank the points"],
		href: "/fresh-tap",
	},
	crowd: [
		{ title: "Front row at soundcheck", by: "@rhea.live", image: vFrontRow },
		{ title: "Behind the decks", by: "@djkabir", image: vDecks },
		{ title: "Main stage, night one", by: "@lollafan.ria", image: vMainStage },
	],
	info: [
		{ label: "Dates", value: "23 and 24 Jan 2027, gates at 12 pm" },
		{ label: "Venue", value: "Mahalaxmi Race Course, Mumbai" },
		{ label: "Winners", value: "Announced in My Wins on 15 Jan" },
	],
};

export const gamesSpace: Space = {
	name: "Fresh Tap",
	title: section(tTap, "Fresh Tap"),
	banners: [
		{ src: bannerTap, alt: "Fresh Tap is live" },
		{ src: bannerBeats, alt: "Fresh Beats: Sprite at Lollapalooza India", href: "/spaces/fresh-beats" },
		{ src: bannerHoops, alt: "Fresh Hoops: Sprite on the court", href: "/spaces/fresh-hoops" },
	],
	games: {
		heading: section(sAllGames, "All games"),
		items: [
			{ title: "Fresh Tap", art: iceMusic, body: "Pop the right bubbles, leave the rest. Three ice cubes, a new rule card every 15 seconds.", href: "/fresh-tap" },
			{ title: "Sprite® × Lollapalooza", art: iceBasketball, body: "Sprite® × Lollapalooza. Tap in time with the track." },
		],
	},
};
