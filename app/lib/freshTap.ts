import type { StaticImageData } from "next/image";

import type { Bubble, Card, GameConfig, ModKind, Modifier, Sticker } from "@/app/lib/api-types";
import { asset } from "@/app/lib/assets";

const blob = asset("/game/bubble-blob.png");
const flower = asset("/game/bubble-flower.png");
const iceCube = asset("/game/bubble-ice_cube.png");
const lemon = asset("/game/bubble-lemon.png");
const lemonSlice = asset("/game/bubble-lemon_slice.png");
const lime = asset("/game/bubble-lime.png");
const lollaCan = asset("/game/bubble-lolla_can.png");
const person = asset("/game/bubble-person.png");
const skull = asset("/game/bubble-skull.png");
const spiral = asset("/game/bubble-spiral.png");
const squiggle = asset("/game/bubble-squiggle.png");
const spriteBottle = asset("/game/bubble-sprite_bottle.png");
const spriteLogo = asset("/game/bubble-sprite_logo.png");
const sun = asset("/game/bubble-sun.png");

/** Bubble art and the name the cards use, per sticker. Sprite leads; the can is the Sprite x Lollapalooza can. */
export const STICKERS: Record<Sticker, { bubble: StaticImageData; name: string }> = {
	sprite_bottle: { bubble: spriteBottle, name: "Sprite bottle" },
	sprite_logo: { bubble: spriteLogo, name: "Sprite logo" },
	lemon: { bubble: lemon, name: "Sprite lemon" },
	lemon_slice: { bubble: lemonSlice, name: "lemon slice" },
	lime: { bubble: lime, name: "lime" },
	ice_cube: { bubble: iceCube, name: "ice cube" },
	sun: { bubble: sun, name: "sun" },
	flower: { bubble: flower, name: "flower" },
	person: { bubble: person, name: "person" },
	lolla_can: { bubble: lollaCan, name: "Sprite can" },
	squiggle: { bubble: squiggle, name: "squiggle" },
	spiral: { bubble: spiral, name: "spiral" },
	blob: { bubble: blob, name: "blob" },
	skull: { bubble: skull, name: "skull" },
};

export const LANES = 4;

/** Speed steps [run second, pace] (mechanics section 4, stretched for 3 s rule cards). The server moves the bubbles; this only sets the bed's tempo. */
const RAMP: [number, number][] = [
	[0, 0.8], [4.8, 1.0], [10.6, 1.2], [17.5, 1.4], [25.4, 1.6], [34.5, 1.8], [44.5, 2.0], [55.6, 2.2], [67.8, 2.4], [81.1, 2.6], [95.4, 2.8], [110.8, 3.0], [127.2, 3.2],
];

export const paceAt = (ms: number) => RAMP.reduce((p, [at, v]) => (ms >= at * 1000 ? v : p), RAMP[0][1]);

/** A bubble's drawn diameter: its share of the board's width, at most 96 design px; never larger than the server's size, which keeps bubbles apart. */
export const bubbleRem = (b: Pick<Bubble, "size">, boardRem: number) => Math.min(b.size * boardRem, 9.6);

/** The board's height over its width; the server lays bubbles out on this shape (domain.BoardAspect). */
export const BOARD_ASPECT = 1.27;

/** Where a bubble's centre is at run time t, in board shares (the same maths the server judges with). */
export const posAt = (b: Bubble, t: number): [number, number] => {
	if (b.flip_ms && t > b.flip_ms) {
		const [x, y] = posAt(b, b.flip_ms);
		return [x, y + (Math.abs(b.vy) * (t - b.flip_ms)) / 1000];
	}
	const dt = (t - b.spawn_ms) / 1000;
	return [b.x + b.vx * dt, b.y + b.vy * dt];
};

export const laneOf = (x: number) => Math.min(Math.max(Math.floor(x * LANES), 0), LANES - 1);

export const modOf = (card: Card | undefined, kind: ModKind): Modifier | undefined => card?.mods.find((m) => m.kind === kind);

/** Where the line starts and ends on a line card (shares of the board's height, for a "below" card). */
export type LineTravel = { from: number; to: number };

/**
 * The moving line's height (share of the board) on a line card at run time t: it eases from `from` (half the
 * board) to `to` (the lower third) over the card, mirrored on "above" cards. Same formula as the server's LineY.
 */
export const lineY = (card: Card, m: Modifier, line: LineTravel, t: number) => {
	const span = card.end_ms - card.play_ms;
	let p = span > 0 ? Math.min(Math.max((t - card.play_ms) / span, 0), 1) : 0;
	p = p * p * (3 - 2 * p);
	const y = line.from + (line.to - line.from) * p;
	return m.above ? 1 - y : y;
};

/** Which 5 s stretch of a card t is in (for the busy-lane message). */
export const sweepStretch = (card: Card, t: number, every: number) => Math.floor(Math.max(t - card.play_ms, 0) / every);

export const flipAt = (card: Card) => (modOf(card, "gravity") ? card.play_ms + Math.floor((card.end_ms - card.play_ms) / 2) : 0);

export type TapHint = "right" | "wrong" | "above" | "below" | "line";

/**
 * Presentation only: what a tap looks like right now, so the note, thud or "Above the line!" plays at once
 * instead of when the server settles it 1.5 s later. Score, ice cubes and streaks still come only from the server.
 */
/** The Sprite can floats as a bonus on every card but the bonus round (all cans) and the breather (tap nothing):
 * a tap on it always counts, and one that floats off is never a miss. Mirrors the server's rule. */
export const isBonusCan = (card: Card, b: Bubble) => b.sticker === "lolla_can" && card.kind !== "bonus" && card.kind !== "breather";

export const tapHint = (card: Card, b: Bubble, t: number, beatStep: number, line: LineTravel, deadZone: number): TapHint => {
	if (isBonusCan(card, b)) return "right";
	const [x, y] = posAt(b, t);
	const right =
		card.kind === "sticker" || card.kind === "bonus"
			? b.sticker === card.sticker
			: card.kind === "lane"
				? (card.lanes ?? []).includes(laneOf(x))
				: card.kind === "beat"
					? b.sticker === card.pattern?.[beatStep % (card.pattern?.length || 1)]
					: false;
	if (!right) return "wrong";
	const m = modOf(card, "line");
	if (m) {
		const ly = lineY(card, m, line, t);
		if (Math.abs(y - ly) < deadZone) return "line";
		if (m.above !== y < ly) return m.above ? "above" : "below";
	}
	return "right";
};

const LANE_TITLES: Record<string, [string, string]> = {
	"0": ["Left lane only", "Anything in the first lane"],
	"3": ["Right lane only", "Anything in the last lane"],
	"1,2": ["Middle lanes only", "Anything in the middle two"],
	"0,3": ["Outer lanes only", "Anything down the sides"],
};

/** The card's headline. */
export const cardTitle = (c: Card) => {
	switch (c.kind) {
		case "sticker":
			return `Tap the ${STICKERS[c.sticker ?? "sun"].name}`;
		case "lane":
			return LANE_TITLES[(c.lanes ?? []).join(",")]?.[0] ?? "Lane rule";
		case "breather":
			return "Thand rakh. Tap nothing";
		case "beat":
			return "Play the beat";
		case "bonus":
			return "Tap the Sprite can";
	}
};

/** What counts, in a line. */
export const cardWhat = (c: Card, breatherSeconds = 8) => {
	switch (c.kind) {
		case "sticker":
			return `Only the ${STICKERS[c.sticker ?? "sun"].name}`;
		case "lane":
			return LANE_TITLES[(c.lanes ?? []).join(",")]?.[1] ?? "Anything in the glowing lanes";
		case "breather":
			return `Nothing at all, for ${breatherSeconds} seconds`;
		case "beat":
			return `${(c.pattern ?? []).map((s) => STICKERS[s].name).join(", then ")}, then repeat`;
		case "bonus":
			return "Only the can, worth 60 each";
	}
};

/** The sticker the card shows. */
export const cardIcon = (c: Card): Sticker =>
	c.kind === "beat" ? (c.pattern?.[0] ?? "sun") : c.kind === "breather" ? "ice_cube" : (c.sticker ?? "sun");

const MOD_TAGS: Record<ModKind, (c: Card, m: Modifier) => string> = {
	gravity: () => "Gravity flips halfway",
	pairs: () => "Pairs: two at once",
	clusters: () => "Clusters: three at once",
	full: () => "Full board: double bubbles",
	line: (_, m) => `Only ${m.above ? "ABOVE" : "BELOW"} the moving line`,
	sweep: () => "Sweep: bubbles cross both ways",
	uneven: (c) => (c.kind === "lane" ? "Decoys flood a wrong lane" : "Busy lane moves every 5 s"),
};

const MOD_EXPLAIN: Record<ModKind, (c: Card, m: Modifier) => string> = {
	gravity: () => "Halfway through, bubbles turn round and fall from the top.",
	pairs: () => "Bubbles come two at a time.",
	clusters: () => "Bubbles come three at a time.",
	full: () => "Twice as many bubbles as usual.",
	line: (_, m) =>
		`A yellow line starts mid-board and slides ${m.above ? "up" : "down"}. Right bubbles count only ${m.above ? "above" : "below"} it.`,
	sweep: () => "Bubbles fly sideways from both sides at once, at different speeds.",
	uneven: (c) => (c.kind === "lane" ? "One wrong lane is flooded with decoys. Stay in yours." : "Most bubbles crowd one lane, and it moves every 5 seconds."),
};

/** One plain sentence per modifier, for the rule card. */
export const modExplains = (c: Card) => c.mods.map((m) => MOD_EXPLAIN[m.kind](c, m));

export const modTags = (c: Card) => c.mods.map((m) => MOD_TAGS[m.kind](c, m)).join(" + ");

/** "Tap the blob · Only ABOVE the moving line + Pairs" */
export const cardDesc = (c: Card) => cardTitle(c) + (c.mods.length ? ` · ${modTags(c)}` : "");

/** Something the player just did that the server has not settled yet: a tap, or a right bubble floating away. */
export type Guess = { id: string; at: number; kind: "hit" | "bonus" | "wrong" | "miss" };

/** What the HUD shows: the server's settled numbers with the unsettled guesses played on top. */
export type Shown = { score: number; streak: number; lives: number; misses: number };

/**
 * Presentation only, so a tap, a miss or a melted ice cube shows the moment it happens instead of when the server
 * settles it (SettleLag later). It mirrors the server's sums; once the server settles past a guess the guess is
 * dropped and the server's own numbers take over, so a wrong guess only ever shows for a moment.
 */
export const replayGuesses = (base: Shown, guesses: Guess[], cfg: GameConfig): Shown =>
	guesses.reduce<Shown>((s, g) => {
		switch (g.kind) {
			case "hit":
				return { ...s, score: s.score + Math.min(cfg.hit_base + cfg.per_streak * s.streak, cfg.hit_cap), streak: s.streak + 1, misses: 0 };
			case "bonus":
				return { ...s, score: s.score + cfg.bonus_points, streak: s.streak + 1, misses: 0 };
			case "wrong":
				return { ...s, streak: 0, lives: Math.max(s.lives - 1, 0) };
			case "miss": {
				const misses = s.misses + 1;
				return misses >= cfg.misses_per_life
					? { ...s, streak: 0, misses: 0, lives: Math.max(s.lives - 1, 0) }
					: { ...s, streak: 0, misses };
			}
		}
	}, base);

export const cardAt = (cards: Card[], t: number) => cards.find((c) => t < c.end_ms) ?? cards[cards.length - 1];

export const formatClock = (ms: number) => {
	const total = Math.max(0, Math.ceil(ms / 1000));
	return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

export const formatScore = (n: number) => n.toLocaleString("en-IN");
