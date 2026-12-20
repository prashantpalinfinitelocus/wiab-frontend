"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import FreshTapBoard, { type BoardFloat } from "@/app/components/FreshTapBoard/FreshTapBoard";
import FreshTapHeader from "@/app/components/FreshTapHeader/FreshTapHeader";
import FreshTapHowTo from "@/app/components/FreshTapHowTo/FreshTapHowTo";
import FreshTapLobby from "@/app/components/FreshTapLobby/FreshTapLobby";
import FreshTapPause from "@/app/components/FreshTapPause/FreshTapPause";
import FreshTapResult from "@/app/components/FreshTapResult/FreshTapResult";
import FreshTapGetReady from "@/app/components/FreshTapGetReady/FreshTapGetReady";
import FreshTapRuleIntro from "@/app/components/FreshTapRuleIntro/FreshTapRuleIntro";
import StatusDialog, { StatusAction } from "@/app/components/StatusDialog/StatusDialog";
import { finishGameAction, forgetPagesAction, pauseGameAction, resumeGameAction, startGameAction, syncGameAction } from "@/app/actions/game";
import {
	finishGuestGameAction,
	pauseGuestGameAction,
	resumeGuestGameAction,
	startGuestGameAction,
	syncGuestGameAction,
} from "@/app/actions/guestGame";
import type { Bubble, Card, GameEvent, GameState, Lobby, Tap } from "@/app/lib/api-types";
import { captchaToken, warmCaptcha } from "@/app/lib/captcha";
import { type Guess, type Shown, cardAt, cardWhat, flipAt, formatClock, isBonusCan, modOf, posAt, replayGuesses, sweepStretch, tapHint } from "@/app/lib/freshTap";
import * as audio from "@/app/lib/freshTapAudio";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

/** The rule intro dissolves into play over this long (Figma: dissolve, 0.3 s, ease out). */
const INTRO_DISSOLVE_MS = 300;

type Phase = "lobby" | "howto" | "play" | "result";
type Banner = { id: number; text: string; tone: "good" | "bad" | "info" };

const MAX_TAPS_PER_SYNC = 24;
/** A tap is sent at once unless a sync went out this recently (keeps a fast tapper inside the API's rate limit). */
const TAP_SYNC_GAP_MS = 200;
const TICK_MS = 100;
/** Server time runs this far from our clock before we nudge ours back; taps must stay inside the API's tolerance. */
const DRIFT_MS = 200;
/** If the server has not closed the run this long after the set ends, ask it to. */
const FINISH_GRACE_MS = 3500;
const SEEN_HOWTO = "wiab_fresh_tap_howto_v3";

/**
 * Fresh Tap client (mechanics v0.2). The server decides everything that counts: the cards, every bubble's path,
 * what a tap is worth, ice cubes, streaks and the end. This component draws its state, reports taps, and plays
 * sound at once from what the tap looks like, so the melody keeps time.
 */
const USER_API = { start: startGameAction, sync: syncGameAction, pause: pauseGameAction, resume: resumeGameAction, finish: finishGameAction };
/** /game: the same game on a guest pass, no login (runs earn no points and stay off the leaderboard). */
const GUEST_API = {
	start: startGuestGameAction,
	sync: syncGuestGameAction,
	pause: pauseGuestGameAction,
	resume: resumeGuestGameAction,
	finish: finishGuestGameAction,
};

export default function FreshTap({ lobby, guest = false }: { lobby: Lobby; guest?: boolean }) {
	const api = guest ? GUEST_API : USER_API;
	const cfg = lobby.config;
	const line = useMemo(() => ({ from: cfg.line_from, to: cfg.line_to }), [cfg.line_from, cfg.line_to]);
	const [phase, setPhase] = useState<Phase>("lobby");
	/** The rules were opened from the lobby link: closing them goes back to the lobby instead of starting. */
	const [rulesOnly, setRulesOnly] = useState(false);
	const [game, setGame] = useState<GameState | null>(null);
	const [cards, setCards] = useState<Card[]>([]);
	const [bubbles, setBubbles] = useState<Bubble[]>([]);
	const [popped, setPopped] = useState<ReadonlySet<string>>(new Set());
	const [paused, setPaused] = useState(false);
	const [busy, setBusy] = useState(false);
	/** START / PLAY AGAIN was tapped and the run is on its way: the get-ready screen shows at once. */
	const [starting, setStarting] = useState(false);
	const [error, setError] = useState<string>();
	const [banner, setBanner] = useState<Banner | null>(null);
	const [floats, setFloats] = useState<BoardFloat[]>([]);
	const [shake, setShake] = useState(false);
	const [flash, setFlash] = useState(0);
	const [now, setNow] = useState(-1);
	const [bestToday, setBestToday] = useState(lobby.best_today);
	const [take, setTake] = useState<audio.TakeStep[]>([]);
	const [beatStep, setBeatStep] = useState({ card: -1, step: 0 });
	const [muted, setMuted] = useState(false);
	const [expired, setExpired] = useState(false);
	/** Taps and misses the server has not settled yet, shown at once (presentation only; see replayGuesses). */
	const [guesses, setGuesses] = useState<Guess[]>([]);
	/** The server's run of right bubbles missed in a row, from its events (it is not in the state). */
	const [serverMisses, setServerMisses] = useState(0);

	const anchor = useRef(0);
	const pausedAt = useRef<number | null>(null);
	const seq = useRef(0);
	const queue = useRef<Tap[]>([]);
	const inFlight = useRef(false);
	const lastSync = useRef(0);
	const finishing = useRef(false);
	const cardsRef = useRef<Card[]>([]);
	const bubblesRef = useRef(new Map<string, Bubble>());
	const shownCard = useRef(-1);
	const playing = useRef(-1);
	const stretch = useRef(-1);
	const flipped = useRef(-1);
	const beat = useRef({ card: -1, step: 0 });
	const ids = useRef(0);
	/** Bubbles already shown as tapped or missed, so the server's later event doesn't play them a second time. */
	const guessed = useRef(new Set<string>());
	const poppedRef = useRef(new Set<string>());
	const settledRef = useRef(0);
	const shownRef = useRef<Shown>({ score: 0, streak: 0, lives: cfg.lives, misses: 0 });

	/** Run time in ms: negative before the first card, frozen while paused. */
	const clock = useCallback(() => (pausedAt.current ?? performance.now()) - anchor.current, []);

	const setAnchor = useCallback((s: GameState) => {
		anchor.current = performance.now() - (s.elapsed_ms - s.starts_in_ms);
	}, []);

	const showBanner = useCallback((text: string, tone: Banner["tone"]) => {
		ids.current += 1;
		setBanner({ id: ids.current, text, tone });
	}, []);

	const addFloat = useCallback((x: number, y: number, text: string, tone: BoardFloat["tone"]) => {
		ids.current += 1;
		const id = ids.current;
		setFloats((f) => [...f.slice(-8), { id, x, y, text, tone }]);
		setTimeout(() => setFloats((f) => f.filter((v) => v.id !== id)), 900);
	}, []);

	const hurt = useCallback(() => {
		setShake(true);
		setFlash((n) => n + 1);
		setTimeout(() => setShake(false), 500);
	}, []);

	const goLogin = useCallback(() => setExpired(true), []);

	/** Server events: the score, streak and ice cubes the player actually earned, and the tune they really played. */
	const onEvents = useCallback(
		(events: GameEvent[]) => {
			const wrongTaps = new Set(events.filter((e) => e.kind === "wrong").map((e) => e.bubble_id));
			for (const e of events) {
				const b = bubblesRef.current.get(e.bubble_id);
				const card = cardsRef.current[e.card];
				// Already shown the moment it happened: only the take and the counters still need the server's word.
				const shown = guessed.current.has(e.bubble_id);
				switch (e.kind) {
					case "hit":
					case "bonus":
						setServerMisses(0);
						setTake((t) => [...t, { hit: true }]);
						if (!shown) addFloat(0.86, 0.04, `+${e.points ?? 0}`, "good");
						break;
					case "milestone":
						showBanner(`Ice cold ×${e.streak ?? 0}`, "good");
						break;
					case "wrong":
						setTake((t) => [...t, { wrong: true }]);
						if (card && !shown) showBanner(card.kind === "breather" ? "Hands off. Tap nothing this round." : `Wrong bubble. ${cardWhat(card)}.`, "bad");
						break;
					case "miss": {
						setServerMisses((e.streak ?? 0) >= cfg.misses_per_life ? 0 : (e.streak ?? 0));
						if (shown) break;
						audio.sfx.tick();
						const [x, y] = b ? posAt(b, b.end_ms) : [0.5, 0.1];
						addFloat(x, y, `Miss ${e.streak ?? 1}/${cfg.misses_per_life}`, "bad");
						break;
					}
					case "life_lost":
						if (shown) break;
						if (!wrongTaps.has(e.bubble_id)) {
							audio.sfx.melt(0);
							audio.buzz(90);
							hurt();
							showBanner("Four right bubbles got away in a row.", "bad");
						}
						addFloat(0.5, 0.2, "-1 ice cube", "bad");
						break;
				}
			}
		},
		[addFloat, cfg.misses_per_life, hurt, showBanner],
	);

	const apply = useCallback(
		(s: GameState) => {
			seq.current = s.seq;
			setGame(s);
			settledRef.current = s.settled_ms;
			setGuesses((g) => (g.some((x) => x.at <= s.settled_ms) ? g.filter((x) => x.at > s.settled_ms) : g));
			if (s.cards?.length) {
				cardsRef.current = s.cards;
				setCards(s.cards);
			}
			if (s.status === "active" && pausedAt.current === null) {
				const drift = clock() - (s.elapsed_ms - s.starts_in_ms);
				if (Math.abs(drift) > DRIFT_MS) anchor.current += drift / 2;
			}
			const t = clock();
			for (const b of s.bubbles) bubblesRef.current.set(b.id, b);
			for (const [id, b] of bubblesRef.current) if (b.end_ms < t - 2000) bubblesRef.current.delete(id);
			setBubbles([...bubblesRef.current.values()].filter((b) => b.end_ms > t - 500));
			onEvents(s.events);
			if (s.status === "over") {
				audio.bedStop();
				if (s.result) {
					if (s.end_reason === "time_up") audio.sfx.finish();
					setBestToday(s.result.best_today);
					setPhase("result");
				} else if (!finishing.current) {
					finishing.current = true;
					void api.finish(s.id).then((r) => {
						if (r.ok) {
							setGame(r.data);
							if (r.data.result) setBestToday(r.data.result.best_today);
						}
						setPhase("result");
					});
				}
			}
		},
		[api, clock, onEvents],
	);

	const sync = useCallback(async () => {
		const id = game?.id;
		if (!id || inFlight.current || pausedAt.current !== null || game.status === "over") return;
		inFlight.current = true;
		lastSync.current = performance.now();
		const taps = queue.current.splice(0, MAX_TAPS_PER_SYNC);
		const res = await api.sync(id, seq.current + 1, taps);
		inFlight.current = false;
		if (res.ok) return apply(res.data);
		if (res.status === 401) return goLogin();
		const state = res.data as GameState | undefined;
		if (state?.id) apply(state);
		else if (res.code === "UNAVAILABLE") queue.current.unshift(...taps);
	}, [api, game, apply, goLogin]);

	const finish = useCallback(async () => {
		if (!game || finishing.current) return;
		finishing.current = true;
		setBusy(true);
		const res = await api.finish(game.id);
		setBusy(false);
		if (res.ok) {
			pausedAt.current = null;
			setPaused(false);
			audio.suspend(false);
			apply(res.data);
		} else if (res.status === 401) goLogin();
		else finishing.current = false;
	}, [api, game, apply, goLogin]);

	const start = useCallback(async () => {
		audio.unlock();
		setMuted(audio.isMuted());
		setBusy(true);
		setStarting(true);
		setError(undefined);
		const res = await api.start(await captchaToken("game_start"));
		setBusy(false);
		setStarting(false);
		if (!res.ok) {
			if (res.status === 401) return goLogin();
			return setError(res.message);
		}
		pausedAt.current = null;
		queue.current = [];
		finishing.current = false;
		bubblesRef.current.clear();
		shownCard.current = playing.current = stretch.current = flipped.current = -1;
		beat.current = { card: -1, step: 0 };
		audio.bedStop();
		audio.setMusic(res.data.music ?? lobby.music);
		setPopped(new Set());
		poppedRef.current = new Set();
		guessed.current.clear();
		settledRef.current = 0;
		setGuesses([]);
		setServerMisses(0);
		setBubbles([]);
		setFloats([]);
		setTake([]);
		setBeatStep({ card: -1, step: 0 });
		setPaused(false);
		setBanner(null);
		setAnchor(res.data);
		setNow(clock());
		apply(res.data);
		setPhase("play");
	}, [api, apply, clock, goLogin, setAnchor, lobby.music]);

	const onStartClick = useCallback(() => {
		audio.unlock();
		if (localStorage.getItem(SEEN_HOWTO)) void start();
		else {
			setRulesOnly(false);
			setPhase("howto");
		}
	}, [start]);

	const pause = useCallback(async () => {
		if (!game || game.status !== "active" || pausedAt.current !== null || busy) return;
		pausedAt.current = performance.now();
		setPaused(true);
		audio.suspend(true);
		const res = await api.pause(game.id);
		if (res.ok) return apply(res.data);
		pausedAt.current = null;
		setPaused(false);
		audio.suspend(false);
		if (res.status === 401) return goLogin();
		showBanner("No pauses left this run.", "bad");
	}, [api, game, busy, apply, goLogin, showBanner]);

	const resume = useCallback(async () => {
		if (!game) return;
		setBusy(true);
		const res = await api.resume(game.id);
		setBusy(false);
		if (!res.ok) {
			if (res.status === 401) return goLogin();
			const state = res.data as GameState | undefined;
			if (state?.id) apply(state);
			return;
		}
		pausedAt.current = null;
		setAnchor(res.data);
		setPaused(false);
		audio.suspend(false);
		apply(res.data);
	}, [api, game, apply, goLogin, setAnchor]);

	const tap = useCallback(
		(b: Bubble, t: number) => {
			const card = cardsRef.current[b.card];
			if (!card || t < card.play_ms || queue.current.length >= MAX_TAPS_PER_SYNC * 2) return;
			if (beat.current.card !== card.index) beat.current = { card: card.index, step: 0 };
			const hint = tapHint(card, b, t, beat.current.step, line, cfg.line_dead_zone);
			const [x, y] = posAt(b, t);
			if (hint === "above" || hint === "below" || hint === "line") {
				// A right bubble on the wrong side of the line: nothing happens and it stays in play (MD-5).
				addFloat(x, y, hint === "line" ? "On the line: no count" : hint === "above" ? "Above the line!" : "Below the line!", "info");
				return;
			}
			queue.current.push({ b: b.id, t });
			poppedRef.current.add(b.id);
			setPopped(new Set(poppedRef.current));
			guessed.current.add(b.id);
			const guess: Guess = { id: b.id, at: t, kind: hint !== "right" ? "wrong" : b.sticker === "lolla_can" ? "bonus" : "hit" };
			setGuesses((g) => [...g, guess]);
			if (hint === "right") {
				audio.note();
				if (!isBonusCan(card, b)) {
					beat.current.step += 1; // a bonus can doesn't move a beat card's pattern on
					setBeatStep({ ...beat.current });
				}
				const after = replayGuesses(shownRef.current, [guess], cfg);
				addFloat(x, y, `+${after.score - shownRef.current.score}`, "good");
			} else {
				audio.sfx.thud();
				audio.sfx.melt();
				audio.buzz(90);
				hurt();
				showBanner(card.kind === "breather" ? "Hands off. Tap nothing this round." : `Wrong bubble. ${cardWhat(card)}.`, "bad");
				addFloat(0.5, 0.2, "-1 ice cube", "bad");
			}
			// Send it now rather than at the next sync tick, so the server settles it sooner.
			if (!inFlight.current && performance.now() - lastSync.current >= TAP_SYNC_GAP_MS) void sync();
		},
		[addFloat, cfg, hurt, showBanner, sync, line],
	);

	/**
	 * A right bubble that just floated away untapped shows as a miss at once (and melts an ice cube on the fourth in
	 * a row), instead of when the server settles it. Presentation only: the server decides, and its numbers win.
	 */
	const catchMisses = useCallback(
		(t: number) => {
			const missed: Bubble[] = [];
			for (const b of bubblesRef.current.values()) {
				if (!b.escapes || b.end_ms > t || b.end_ms <= settledRef.current || guessed.current.has(b.id) || poppedRef.current.has(b.id)) continue;
				const card = cardsRef.current[b.card];
				if (!card || card.kind === "breather") continue;
				const step = beat.current.card === card.index ? beat.current.step : 0;
				if (!isBonusCan(card, b) && tapHint(card, b, b.end_ms, step, line, cfg.line_dead_zone) !== "wrong") missed.push(b);
			}
			if (!missed.length) return;
			missed.sort((a, c) => a.end_ms - c.end_ms);
			let shown = shownRef.current;
			const fresh: Guess[] = [];
			for (const b of missed) {
				guessed.current.add(b.id);
				const guess: Guess = { id: b.id, at: b.end_ms, kind: "miss" };
				fresh.push(guess);
				const after = replayGuesses(shown, [guess], cfg);
				const [x, y] = posAt(b, b.end_ms);
				audio.sfx.tick();
				if (after.lives < shown.lives) {
					audio.sfx.melt(0);
					audio.buzz(90);
					hurt();
					showBanner("Four right bubbles got away in a row.", "bad");
					addFloat(0.5, 0.2, "-1 ice cube", "bad");
				} else addFloat(x, y, `Miss ${after.misses}/${cfg.misses_per_life}`, "bad");
				shown = after;
			}
			shownRef.current = shown;
			setGuesses((g) => [...g, ...fresh]);
		},
		[addFloat, cfg, hurt, showBanner, line],
	);

	// Game loop tick: the clock, cards and their messages, the bed's speed and the sync cadence. Bubbles are drawn
	// by the board's own animation frame.
	useEffect(() => {
		if (phase !== "play") return;
		const timer = setInterval(() => {
			const t = clock();
			setNow(t);
			if (pausedAt.current !== null || !cardsRef.current.length) return;
			const card = cardAt(cardsRef.current, Math.max(t, 0));
			if (card.index !== shownCard.current) {
				// A new card: the board clears, the bed drops, the signature plays and the phone pulses twice (RS).
				shownCard.current = card.index;
				stretch.current = -1;
				setBanner(null);
				setFloats([]);
				audio.cardShown(card.index);
				audio.sfx.signature();
				audio.buzz([60, 80, 60]);
			}
			if (t >= card.play_ms && playing.current !== card.index) {
				playing.current = card.index;
				audio.cardPlay();
			}
			audio.musicTick(t);
			const flip = flipAt(card);
			if (flip && t >= flip && flipped.current !== card.index) {
				flipped.current = card.index;
				showBanner("Gravity flipped! Bubbles fall now.", "info");
				setFlash((n) => n + 1);
				audio.buzz([40, 40, 40]);
			}
			if (t >= card.play_ms && modOf(card, "uneven")) {
				const s = sweepStretch(card, t, cfg.switch_every_ms);
				if (stretch.current >= 0 && s !== stretch.current) showBanner("The busy lane moved.", "info");
				stretch.current = s;
			}
			catchMisses(t);
			if (performance.now() - lastSync.current >= cfg.sync_interval_ms) void sync();
			if (game && t > game.duration_ms + FINISH_GRACE_MS) void finish();
		}, TICK_MS);
		return () => clearInterval(timer);
	}, [phase, clock, sync, finish, game, cfg.sync_interval_ms, cfg.switch_every_ms, showBanner, catchMisses]);

	// Leaving the tab pauses the run (mechanics G-2; the server would end an idle run anyway).
	useEffect(() => {
		if (phase !== "play") return;
		const onHide = () => {
			if (document.visibilityState === "hidden" && clock() >= 0) void pause();
		};
		document.addEventListener("visibilitychange", onHide);
		return () => document.removeEventListener("visibilitychange", onHide);
	}, [phase, pause, clock]);

	useEffect(() => {
		if (!banner) return;
		const timer = setTimeout(() => setBanner(null), 1800);
		return () => clearTimeout(timer);
	}, [banner]);

	useEffect(() => {
		// Warm up what START needs, so the tap only waits for the server.
		warmCaptcha();
		audio.setMusic(lobby.music);
		return () => audio.bedStop();
	}, [lobby.music]);

	useEffect(() => {
		if (phase === "result") void forgetPagesAction();
	}, [phase]);

	const t = now;
	const card = cards.length ? cardAt(cards, Math.max(t, 0)) : undefined;
	const shown = game
		? replayGuesses({ score: game.score, streak: game.streak, lives: game.lives, misses: serverMisses }, guesses.filter((g) => g.at > game.settled_ms), cfg)
		: { score: 0, streak: 0, lives: cfg.lives, misses: 0 };
	useEffect(() => {
		shownRef.current = shown;
	});
	const frozen = !card || t < card.play_ms;

	return (
		<div className="relative flex min-h-dvh flex-1 flex-col overscroll-none">
			<FreshTapHeader
				home={phase !== "howto"}
				signedIn={!guest}
				hud={
					phase === "play" && game
						? {
								clock: formatClock(game.duration_ms - Math.max(t, 0)),
								lives: shown.lives,
								maxLives: cfg.lives,
								paused,
								onPause: () => void (paused ? resume() : pause()),
								pauseDisabled: busy || (!paused && game.pauses_left <= 0),
								muted,
								onMute: () => {
									audio.unlock();
									audio.setMuted(!muted);
									setMuted(!muted);
								},
							}
						: undefined
				}
			/>

			{phase === "lobby" && (
				<FreshTapLobby
					bestToday={bestToday}
					onStart={onStartClick}
					onHowTo={() => {
						setRulesOnly(true);
						setPhase("howto");
					}}
					starting={busy}
					error={error}
				/>
			)}
			{phase === "howto" && (
				<FreshTapHowTo
					doneLabel={rulesOnly ? "BACK" : undefined}
					onDone={() => {
						localStorage.setItem(SEEN_HOWTO, "1");
						if (rulesOnly) setPhase("lobby");
						else void start();
					}}
				/>
			)}

			{phase === "play" && game && card && (
				<>
					<FreshTapBoard
						bubbles={bubbles}
						card={card}
						score={shown.score}
						streak={shown.streak}
						beatStep={card.index === beatStep.card ? beatStep.step : 0}
						line={line}
						clock={clock}
						popped={popped}
						onTap={tap}
						frozen={paused || frozen}
						shake={shake}
						floats={floats}
					/>
					{t < card.play_ms + INTRO_DISSOLVE_MS && (
						<FreshTapRuleIntro
							key={`intro-${card.index}`}
							card={card}
							count={[card.index + 1, cards.length]}
							leftMs={card.play_ms - t}
							leaving={!frozen}
						/>
					)}
					{flash > 0 && <div key={`flash-${flash}`} aria-hidden className="pointer-events-none absolute inset-0 z-30 animate-[game-flash_0.25s_ease-out_forwards] bg-white" />}
					{banner && (
						<div key={`banner-${banner.id}`} aria-live="polite" className="pointer-events-none absolute inset-x-[2rem] top-[38%] z-40 flex justify-center">
							<Text
								className={cn(
									"rounded-[1.6rem] px-[1.6rem] py-[0.8rem] text-center font-aktiv text-[1.8rem] font-black shadow-[0_0.6rem_1.6rem_rgba(11,59,140,0.25)]",
									banner.tone === "bad" ? "bg-game-red text-white" : banner.tone === "good" ? "bg-green text-white italic" : "bg-white text-navy",
								)}
							>
								{banner.text}
							</Text>
						</div>
					)}
					{paused && (
						<FreshTapPause
							pausesLeft={game.pauses_left}
							score={shown.score}
							streak={shown.streak}
							busy={busy}
							onResume={() => void resume()}
							onQuit={() => void finish()}
						/>
					)}
				</>
			)}

			{phase === "result" && game?.result && (
				<FreshTapResult result={game.result} endReason={game.end_reason} take={take} onPlayAgain={() => void start()} starting={busy} error={error} />
			)}
			{phase === "result" && !game?.result && (
				<div className="flex flex-1 items-center justify-center">
					<Text className="font-aktiv text-[1.6rem] font-bold text-navy">Adding up your run…</Text>
				</div>
			)}
			{starting && <FreshTapGetReady />}
			{expired && (
				<StatusDialog status="expired">
					<StatusAction href={guest ? "/game" : "/login?next=/fresh-tap"}>{guest ? "Play again" : "Log in"}</StatusAction>
					<StatusAction secondary href="/">
						Go to home
					</StatusAction>
				</StatusDialog>
			)}
		</div>
	);
}
