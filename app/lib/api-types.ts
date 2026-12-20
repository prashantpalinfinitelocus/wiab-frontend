/** Shapes the Go API returns (snake_case, as on the wire). Shared by Server Actions and client components. */

export type User = {
	id: string;
	mobile: string;
	name: string;
	email: string;
	avatar: string;
	city: string;
	address1: string;
	address2: string;
	landmark: string;
	pincode: string;
	state: string;
	date_of_birth: string;
	gender: string;
	preferences: Record<string, string>;
	profile_completed: boolean;
};

/** Sprite leads; the squiggle, spiral, blob and skull are retired from new runs but kept so older runs still draw. */
export type Sticker =
	| "sprite_bottle"
	| "sprite_logo"
	| "lemon"
	| "lemon_slice"
	| "lime"
	| "ice_cube"
	| "sun"
	| "flower"
	| "person"
	| "lolla_can"
	| "squiggle"
	| "spiral"
	| "blob"
	| "skull";

/** A bubble moves in a straight line from (x, y) at (vx, vy) board shares a second; flip_ms turns it round. */
export type Bubble = {
	id: string;
	sticker: Sticker;
	card: number;
	/** Diameter, share of the board's width. */
	size: number;
	spawn_ms: number;
	end_ms: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	flip_ms?: number;
	/** It floats off the board at end_ms (and can be missed); otherwise the board clears it. */
	escapes?: boolean;
};

export type CardKind = "sticker" | "lane" | "breather" | "beat" | "bonus";

export type ModKind = "gravity" | "pairs" | "clusters" | "full" | "line" | "sweep" | "uneven";

export type Modifier = { kind: ModKind; above?: boolean; lanes?: number[] };

/** One rule card. The board is frozen from show_ms to play_ms while the card shows. */
export type Card = {
	index: number;
	kind: CardKind;
	sticker?: Sticker;
	lanes?: number[];
	pattern?: Sticker[];
	leave: Sticker[];
	tutorial?: boolean;
	mods: Modifier[];
	show_ms: number;
	play_ms: number;
	end_ms: number;
};

export type GameEventKind = "hit" | "bonus" | "milestone" | "wrong" | "no_count" | "miss" | "life_lost";

export type GameEvent = { kind: GameEventKind; bubble_id: string; at_ms: number; points?: number; streak?: number; card: number };

export type GameResult = {
	score: number;
	best_today: number;
	points_awarded: number;
	daily_rank: number;
	best_streak: number;
	hits: number;
	under_review: boolean;
	cards_reached: number;
	card_count: number;
	played_ms: number;
	/** The card each ice cube melted on, in order. */
	lost_on: number[];
	/** Right taps per card. */
	card_hits: number[];
};

export type GameState = {
	id: string;
	status: "active" | "paused" | "over";
	end_reason?: "time_up" | "lives_out" | "quit" | "abandoned";
	seq: number;
	starts_in_ms: number;
	elapsed_ms: number;
	remaining_ms: number;
	settled_ms: number;
	score: number;
	lives: number;
	streak: number;
	pauses_left: number;
	duration_ms: number;
	card_index: number;
	/** The whole set; sent when a run starts or is reloaded. */
	cards?: Card[];
	bubbles: Bubble[];
	events: GameEvent[];
	rejected: number;
	result?: GameResult;
	/** The run's soundtrack; sent with the cards. */
	music?: Music;
};

/** A backing track and how to play it in time (music rules TD-1 to TD-9). */
export type MusicTrack = {
	id: string;
	file: string;
	bpm: number;
	first_beat_s: number;
	loop_start_s: number;
	loop_end_s: number;
	/** Semitones that move the melody into the track's key. */
	key_offset: number;
};

/** One part of the soundtrack; it starts in the pause of card `card` (-1: the run ends first). */
export type MusicPart = { track: MusicTrack; from_ms: number; card: number };

/** The day's music sequence laid over the day's cards. */
export type Music = { id: string; parts: MusicPart[] };

export type GameConfig = {
	duration_ms: number;
	card_count: number;
	lives: number;
	misses_per_life: number;
	max_pauses: number;
	sync_interval_ms: number;
	stickers: Sticker[];
	bonus_points: number;
	streak_every: number;
	switch_every_ms: number;
	/** The line starts at line_from (share of the board's height) and slides to line_to over the card. */
	line_from: number;
	line_to: number;
	line_dead_zone: number;
	run_points: number;
	hit_base: number;
	per_streak: number;
	hit_cap: number;
};

export type Lobby = { best_today: number; runs_today: number; runs_per_day: number; config: GameConfig; music?: Music };

export type Tap = { b: string; t: number };

export type Tier = { id: string; label: string; min_points: number; reached: boolean };

export type Wins = {
	points: number;
	tiers: Tier[];
	recent_runs: { id: string; score: number; points: number; ended_at: string; end_reason: string }[];
};

export type LeaderboardEntry = { rank: number; name: string; avatar: string; score: number; is_you: boolean };

export type LeaderboardPeriod = "daily" | "weekly" | "monthly";

/** A leaderboard ranks players by their best single-run score (`score`) in the IST period; `ends_at` (RFC 3339) is when
 * the period closes, missing from APIs older than the weekly board. */
export type Leaderboard = {
	period: LeaderboardPeriod;
	/** First and last IST day of the period (YYYY-MM-DD). */
	from: string;
	to: string;
	ends_at?: string;
	/** The period is over: this is its final result. */
	closed: boolean;
	entries: LeaderboardEntry[];
	you?: LeaderboardEntry;
	prize: string;
};

/** The top places of each closed period, newest first. */
export type LeaderboardWinners = { period: LeaderboardPeriod; boards: Leaderboard[] };

export type AwardStatus = "open" | "claimed" | "forfeited";

/** A prize the player won (Claim your reward). */
export type Award = {
	id: string;
	kind: string;
	title: string;
	/** Why it was won: "Daily winner, 14 Dec". */
	label: string;
	status: AwardStatus;
	/** When the claim window closes (72 hours after the win). */
	claim_by: string;
	/** A QR pass rather than a parcel. */
	eticket: boolean;
	delivery: string;
	claimed_at?: string;
	ticket?: string;
	/** The e-ticket QR as a PNG data URL. */
	ticket_qr?: string;
	city?: string;
	holder?: string;
};

export type Awards = { awards: Award[] };

/** The claim form; the ID photos are base64 without the data: prefix. */
export type ClaimRequest = {
	name: string;
	email: string;
	address1: string;
	address2: string;
	landmark: string;
	pincode: string;
	city: string;
	state: string;
	consent: boolean;
	id_front: string;
	id_back: string;
};

export type ReferralStatus = "pending" | "accepted";

/** A friend the player referred. `mobile` comes masked ("+91-XXXXXX6246"). */
export type Referral = {
	id: string;
	mobile: string;
	referred_at: string;
	status: ReferralStatus;
	points: number;
	reminders_sent: number;
	can_remind: boolean;
};

/** GET /referrals: the player's own code and referrals, and the invite code they applied as a friend. */
export type Referrals = {
	code: string;
	daily_limit: number;
	left_today: number;
	reward_points: number;
	unseen_accepted: number;
	invite: { applied: boolean; code: string };
	/** Newest first. */
	referrals: Referral[];
};

export type ReferralSent = { code: string; sms_sent: boolean; left_today: number; referral: Referral };

export type ReminderSent = { sms_sent: boolean; referral: Referral };
