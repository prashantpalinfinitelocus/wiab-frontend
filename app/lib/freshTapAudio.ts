/**
 * Fresh Tap sound (mechanics section 9, music rules v0.1). Two layers (feedback of 17 Dec):
 * - the BGM: design's original bed, looped under the whole run, low-passed and played softly;
 * - the taps: every right tap plays the next beat of the run's song (one of the shared tracks, picked at random per
 *   run by the server, switching at the sequence's cards), on the BGM's grid. So the player plays the song forward,
 *   beat by beat. Nothing else plays a tune: the piano stand-in (a Für Elise replacement) is gone (feedback of 17 Dec).
 * Plus the rule-change signature (RS-1 to RS-7), the wrong-tap thud, the ice-cube melt and the miss tick.
 * Browsers only allow sound after a tap, so `unlock()` is called from the start button.
 */

import type { Music, MusicTrack } from "@/app/lib/api-types";
import { assetUrl } from "@/app/lib/assets";

/** Library tracks are served from here; a file starting with "/" is a full path. */
const TRACKS_DIR = "/game/audio/tracks/";

/** Design's original bed: the BGM of every run. */
const BED_TRACK: MusicTrack = {
	id: "bed",
	file: "/game/audio/bed.mp3",
	bpm: 130.02,
	first_beat_s: 0.2208,
	loop_start_s: 0.2208,
	loop_end_s: 29.758,
	key_offset: 0,
};
/** No songs from the server: right taps play no tune (the BGM still plays). */
const NO_SONGS: Music = { id: "none", parts: [] };

/** A tap this soon after a sixteenth still sounds on it, so it plays at once instead of waiting for the next. */
const ON_BEAT_LATE = 0.035;
const BED_GAIN = 0.2;
const BED_DUCK = 0.0001;
/** A tap's song slice: fade in and out this fast so it never clicks, at this level over the BGM. */
const SLICE_ATTACK = 0.008;
const SLICE_RELEASE = 0.06;
const SLICE_GAIN = 0.85;
/** Later parts start loading this long before their switch point, well over the 30 s FL-4 asks for. */
const PRELOAD_MS = 60_000;

type Voice = { ctx: BaseAudioContext; out: AudioNode; noise: AudioBuffer };


function env(g: GainNode, t: number, attack: number, peak: number, decay: number) {
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
	g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function tone(v: Voice, f: number, t: number, dur: number, type: OscillatorType, peak: number, fEnd?: number) {
	const o = v.ctx.createOscillator();
	const g = v.ctx.createGain();
	o.type = type;
	o.frequency.setValueAtTime(f, t);
	if (fEnd) o.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
	env(g, t, 0.006, peak, dur);
	o.connect(g).connect(v.out);
	o.start(t);
	o.stop(t + dur + 0.05);
}

function hiss(v: Voice, t: number, dur: number, peak: number, type: BiquadFilterType, f: number, fEnd?: number, q?: number) {
	const s = v.ctx.createBufferSource();
	const fl = v.ctx.createBiquadFilter();
	const g = v.ctx.createGain();
	s.buffer = v.noise;
	fl.type = type;
	fl.frequency.setValueAtTime(f, t);
	if (fEnd) fl.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
	if (q) fl.Q.value = q;
	env(g, t, 0.004, peak, dur);
	s.connect(fl).connect(g).connect(v.out);
	s.start(t, Math.random() * 0.5);
	s.stop(t + dur + 0.05);
}

/** The wrong-tap thud, as heard in the game. */
function thud(v: Voice, t: number) {
	tone(v, 95, t, 0.3, "sine", 0.9, 42);
	hiss(v, t, 0.12, 0.2, "lowpass", 600);
}

function noiseBuffer(ctx: BaseAudioContext) {
	const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
	const d = b.getChannelData(0);
	for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	return b;
}

const A: {
	ctx: AudioContext | null;
	master: GainNode | null;
	sfx: Voice | null;
	mel: Voice | null;
	bedGain: GainNode | null;
	lp: BiquadFilterNode | null;
	muted: boolean;
} = { ctx: null, master: null, sfx: null, mel: null, bedGain: null, lp: null, muted: false };

/** The track playing now and where its media clock was at a context time, so a tap can be nudged onto its grid. */
type Playing = { src: AudioBufferSourceNode; gain: GainNode; track: MusicTrack; anchor: { ctx: number; media: number; rate: number } };

const M: {
	/** The run's songs: the taps play them, one part at a time. */
	plan: Music;
	/** The part whose song the taps play now. */
	part: number;
	/** The BGM, once it plays. */
	playing: Playing | null;
	/** How many beats of each song the taps have played, so the next tap carries on from there. */
	songBeat: Map<string, number>;
	bytes: Map<string, Promise<ArrayBuffer>>;
	decoded: Map<string, AudioBuffer>;
	decoding: Set<string>;
} = { plan: NO_SONGS, part: 0, playing: null, songBeat: new Map(), bytes: new Map(), decoded: new Map(), decoding: new Set() };

const trackURL = (t: MusicTrack) => assetUrl(t.file.startsWith("/") ? t.file : TRACKS_DIR + t.file);

/** Downloads a track's file once; a failed download may be tried again later. */
function fetchTrack(t: MusicTrack): Promise<ArrayBuffer> {
	let p = M.bytes.get(t.id);
	if (!p) {
		p = fetch(trackURL(t)).then((r) => {
			if (!r.ok) throw new Error(`track ${t.id}: ${r.status}`);
			return r.arrayBuffer();
		});
		p.catch(() => M.bytes.delete(t.id));
		M.bytes.set(t.id, p);
	}
	return p;
}

/** Downloads and decodes a part's song, once the audio context exists. The game plays on without it (FL-6). */
function loadPart(i: number) {
	const t = M.plan.parts[i]?.track;
	if (t) loadTrack(t);
}

function loadTrack(t: MusicTrack) {
	const p = fetchTrack(t);
	const ctx = A.ctx;
	if (!ctx || M.decoded.has(t.id) || M.decoding.has(t.id)) return;
	M.decoding.add(t.id);
	p.then((b) => ctx.decodeAudioData(b.slice(0)))
		.then((buf) => M.decoded.set(t.id, buf))
		.catch(() => {})
		.finally(() => M.decoding.delete(t.id));
}

const MUTE_KEY = "wiab_fresh_tap_muted";

/**
 * Sets the run's songs (the day's sequence from the lobby, then the run's own) and starts downloading the first,
 * so it is usually ready by the first right tap (FL-3). Null leaves the taps silent over the BGM.
 */
export function setMusic(plan: Music | null | undefined) {
	const next = plan?.parts.length ? plan : NO_SONGS;
	if (next.id !== M.plan.id || next.parts.length !== M.plan.parts.length) {
		bedStop();
		M.plan = next;
	}
	if (typeof window !== "undefined") {
		loadTrack(BED_TRACK);
		loadPart(0);
	}
}

/** Creates (or resumes) the audio context. Call from a tap. */
export function unlock() {
	if (typeof window === "undefined") return;
	if (A.ctx) {
		if (A.ctx.state === "suspended") void A.ctx.resume();
		return;
	}
	const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
	if (!Ctx) return;
	const ctx = (A.ctx = new Ctx());
	A.muted = localStorage.getItem(MUTE_KEY) === "1";
	A.master = ctx.createGain();
	A.master.gain.value = A.muted ? 0 : 0.9;
	A.master.connect(ctx.destination);
	const noise = noiseBuffer(ctx);
	const sfx = ctx.createGain();
	sfx.gain.value = 0.8;
	sfx.connect(A.master);
	const mel = ctx.createGain();
	mel.gain.value = 0.9;
	mel.connect(A.master);
	A.sfx = { ctx, out: sfx, noise };
	A.mel = { ctx, out: mel, noise };
	// The BGM is low-passed so the taps sit on top of it.
	A.lp = ctx.createBiquadFilter();
	A.lp.type = "lowpass";
	A.lp.frequency.value = 2200;
	A.bedGain = ctx.createGain();
	A.bedGain.gain.value = BED_GAIN;
	A.lp.connect(A.bedGain).connect(A.master);
	loadTrack(BED_TRACK);
	loadPart(M.part);
}

export const isMuted = () => A.muted;

export function setMuted(muted: boolean) {
	A.muted = muted;
	localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
	if (A.master && A.ctx) A.master.gain.setTargetAtTime(muted ? 0 : 0.9, A.ctx.currentTime, 0.02);
}

export function suspend(on: boolean) {
	if (!A.ctx) return;
	void (on ? A.ctx.suspend() : A.ctx.resume());
}

/**
 * Tracks always play at their own speed. Speeding a track up with the bubbles also raised its pitch, by up to a
 * semitone and a bit, so the tap notes (tuned to the track's key) sounded out of tune and off its beat.
 */
const TRACK_RATE = 1;

/** Where in its file the playing track is: the intro plays once, then the loop repeats (MS-2). */
function mediaNow(p: Playing) {
	if (!A.ctx) return 0;
	const { ctx, media, rate } = p.anchor;
	const raw = media + (A.ctx.currentTime - ctx) * rate;
	const { loop_start_s: ls, loop_end_s: le } = p.track;
	return raw < le ? raw : ls + ((raw - ls) % (le - ls));
}

/** Starts the BGM at its first downbeat, if it has loaded. */
function trackStart(): boolean {
	const t = BED_TRACK;
	const buf = M.decoded.get(t.id);
	if (!A.ctx || !A.lp || M.playing || !buf) return false;
	const src = A.ctx.createBufferSource();
	const gain = A.ctx.createGain();
	src.buffer = buf;
	src.loop = true;
	src.loopStart = t.loop_start_s;
	src.loopEnd = Math.min(t.loop_end_s, buf.duration);
	const rate = TRACK_RATE;
	src.playbackRate.value = rate;
	src.connect(gain).connect(A.lp);
	const at = A.ctx.currentTime + 0.02;
	src.start(at, t.first_beat_s);
	M.playing = { src, gain, track: t, anchor: { ctx: at, media: t.first_beat_s, rate } };
	return true;
}

/** Stops the playing track, at once or after a fade. */
function trackStop(fade = 0) {
	const p = M.playing;
	M.playing = null;
	if (!p || !A.ctx) return;
	const t = A.ctx.currentTime;
	try {
		if (fade > 0) {
			p.gain.gain.setValueAtTime(p.gain.gain.value, t);
			p.gain.gain.linearRampToValueAtTime(0.0001, t + fade);
			p.src.stop(t + fade + 0.02);
		} else p.src.stop();
	} catch {
		// already stopped
	}
}

/** Stops the BGM and rewinds the songs to their start, for a new run or the end of one. */
export function bedStop() {
	trackStop();
	M.part = 0;
	M.songBeat.clear();
	if (A.ctx && A.bedGain) A.bedGain.gain.setValueAtTime(BED_GAIN, A.ctx.currentTime);
}

/** Called with run time on every game tick: later parts download ahead of their switch point (FL-4). */
export function musicTick(runMs: number) {
	M.plan.parts.forEach((p, i) => {
		if (i > M.part && p.card >= 0 && runMs >= p.from_ms - PRELOAD_MS) loadPart(i);
	});
}

/**
 * A rule card shows. The BGM drops so the signature is the only sound (RS-4). If the next song is due by this card
 * and has loaded, the taps move on to it from here; one that isn't ready waits for the first card after it is (FL-5).
 */
export function cardShown(cardIndex: number) {
	while (M.part + 1 < M.plan.parts.length) {
		const p = M.plan.parts[M.part + 1];
		if (p.card < 0 || cardIndex < p.card) break;
		if (!M.decoded.has(p.track.id)) {
			loadPart(M.part + 1);
			break;
		}
		M.part++;
	}
	duck(true);
}

/** Play resumes after a rule card: the BGM comes back, starting with the run's first card. */
export function cardPlay() {
	if (!M.playing) trackStart();
	duck(false);
}

/** The music drops under a rule card so the signature is the only sound (RS-4). */
export function duck(on: boolean) {
	if (!A.ctx || !A.bedGain) return;
	A.bedGain.gain.setTargetAtTime(on ? BED_DUCK : BED_GAIN, A.ctx.currentTime, 0.05);
}

/** One beat of a song, or two on a fast one, so a slice is long enough to hear what it is. */
const sliceBeats = (t: MusicTrack) => (t.bpm >= 140 ? 2 : 1);

/** Where in its file a song's `beat`-th slice starts: from its first beat on, wrapping inside its loop. */
function sliceAt(t: MusicTrack, beat: number, buffer: AudioBuffer) {
	const len = (60 / t.bpm) * sliceBeats(t);
	const loopEnd = Math.min(t.loop_end_s, buffer.duration);
	let at = t.first_beat_s + beat * len;
	if (at + len > loopEnd) at = t.loop_start_s + ((at - t.loop_start_s) % (loopEnd - t.loop_start_s));
	return { at, len };
}

/** Plays a slice of a song into `out` at context time `when`, faded in and out. */
function playSlice(ctx: BaseAudioContext, out: AudioNode, buffer: AudioBuffer, at: number, len: number, when: number, gain: number) {
	const src = ctx.createBufferSource();
	const g = ctx.createGain();
	src.buffer = buffer;
	g.gain.setValueAtTime(0.0001, when);
	g.gain.linearRampToValueAtTime(gain, when + SLICE_ATTACK);
	g.gain.setValueAtTime(gain, when + Math.max(SLICE_ATTACK, len - SLICE_RELEASE));
	g.gain.linearRampToValueAtTime(0.0001, when + len);
	src.connect(g).connect(out);
	src.start(when, at, len + 0.01);
}

/**
 * A right tap: plays the next beat of the run's song, onto the BGM's next sixteenth (MS-6), and starts the BGM if it
 * isn't playing yet (MS-1). Until the song has loaded a right tap plays no tune, only the BGM carries on.
 */
export function note() {
	if (!A.ctx || !A.mel) return;
	if (!M.playing) trackStart();
	let d = 0;
	const p = M.playing;
	if (p) {
		// Every tap lands on the BGM's sixteenth grid: one just after a grid point plays now, any other waits for the
		// next one (at most a sixteenth, about 115 ms).
		const media = mediaNow(p);
		const sixteenth = 60 / p.track.bpm / 4;
		const since = (media - p.track.first_beat_s) % sixteenth;
		d = since < 0 ? -since / p.anchor.rate : since < ON_BEAT_LATE ? 0 : (sixteenth - since) / p.anchor.rate; // < 0: the BGM starts in a moment
	}
	const song = M.plan.parts[M.part]?.track;
	const buffer = song && M.decoded.get(song.id);
	if (song && buffer) {
		const beat = M.songBeat.get(song.id) ?? 0;
		M.songBeat.set(song.id, beat + 1);
		const { at, len } = sliceAt(song, beat, buffer);
		playSlice(A.ctx, A.mel.out, buffer, at, len, A.ctx.currentTime + d, SLICE_GAIN);
	}
}

export const sfx = {
	/** The rule-change sound: one shape, used for nothing else (RS-1, RS-2). */
	signature() {
		if (!A.ctx || !A.sfx) return;
		const t = A.ctx.currentTime;
		hiss(A.sfx, t, 0.36, 0.3, "bandpass", 700, 6500, 3);
		for (const [f, d] of [
			[1318.5, 0.38],
			[1568, 0.52],
			[2093, 0.66],
		]) {
			tone(A.sfx, f, t + d, 0.6, "sine", 0.22);
			tone(A.sfx, f * 2.76, t + d, 0.25, "sine", 0.05);
		}
	},
	thud() {
		if (A.ctx && A.sfx) thud(A.sfx, A.ctx.currentTime);
	},
	/** An ice cube cracks and sizzles (LV-3). */
	melt(delay = 0.18) {
		if (!A.ctx || !A.sfx) return;
		const t = A.ctx.currentTime + delay;
		hiss(A.sfx, t, 0.05, 0.7, "highpass", 3000);
		hiss(A.sfx, t + 0.04, 0.04, 0.5, "highpass", 2200);
		hiss(A.sfx, t + 0.08, 0.6, 0.16, "bandpass", 5200, 7000, 1.5);
	},
	tick() {
		if (!A.ctx || !A.sfx) return;
		tone(A.sfx, 1250, A.ctx.currentTime, 0.05, "sine", 0.08);
	},
	/** The run is over: a rising bell chime (no piano). */
	finish() {
		if (!A.ctx || !A.sfx) return;
		const t = A.ctx.currentTime;
		[880, 1046.5, 1318.5, 1760].forEach((f, i) => {
			tone(A.sfx!, f, t + i * 0.1, 0.7, "sine", 0.2);
			tone(A.sfx!, f * 2.76, t + i * 0.1, 0.2, "sine", 0.04);
		});
	},
};

export const buzz = (pattern: number | number[]) => {
	try {
		navigator.vibrate?.(pattern);
	} catch {
		// no vibration on iPhone (mechanics G-4)
	}
};

/** One step of the player's take: a right tap (the next stretch of the song) or a wrong tap. */
export type TakeStep = { hit: true } | { wrong: true };

/** Lead-in before the first step, and the ring-out after the last, where the song fades away. */
const LEAD_IN = 0.03;
const RING_OUT = 1.2;

/** The take's song: the run's first song that loaded. */
function takeSong(): { track: MusicTrack; buffer: AudioBuffer } | null {
	for (const p of M.plan.parts) {
		const buffer = M.decoded.get(p.track.id);
		if (buffer) return { track: p.track, buffer };
	}
	return null;
}

/**
 * Renders the take (feedback of 17 Dec): only the song the player's right taps played, and the wrong-tap sound. No
 * BGM. Steps run back to back, an eighth of the song's beat each: a right tap plays the song's next eighth, so a run of
 * right taps plays it straight through; a wrong tap is a thud in its own step, and the song carries on after it.
 * Null without a loaded song. The same
 * buffer is played, downloaded and shared (mechanics ER-5). `times` are when each step starts.
 */
export async function renderTake(take: TakeStep[]): Promise<{ buffer: AudioBuffer; times: number[] } | null> {
	const song = takeSong();
	if (typeof OfflineAudioContext === "undefined" || take.length === 0 || !song) return null;
	const step = 60 / song.track.bpm / 2;
	const sampleRate = 44100;
	const times = take.map((_, i) => LEAD_IN + i * step);
	const end = LEAD_IN + take.length * step + RING_OUT;
	const ctx = new OfflineAudioContext(2, Math.ceil(end * sampleRate), sampleRate);
	const out = ctx.createGain();
	out.gain.value = 0.9;
	out.connect(ctx.destination);
	const v: Voice = { ctx, out, noise: noiseBuffer(ctx) };

	// Right taps in a row play as one unbroken stretch of the song, faded only at its ends, so it never stutters.
	const loopEnd = Math.min(song.track.loop_end_s, song.buffer.duration);
	let songAt = song.track.first_beat_s;
	let run: { t: number; at: number; len: number } | null = null;
	const flush = (ringOut = 0) => {
		if (run) playSlice(ctx, out, song.buffer, run.at, Math.min(run.len + ringOut, loopEnd - run.at), run.t, SLICE_GAIN);
		run = null;
	};
	take.forEach((s, i) => {
		if (!("hit" in s)) {
			flush();
			thud(v, times[i]);
			return;
		}
		if (songAt + step > loopEnd) {
			flush();
			songAt = song.track.loop_start_s;
		}
		if (run) run.len += step;
		else run = { t: times[i], at: songAt, len: step };
		songAt += step;
	});
	// The last stretch rings on for the ring-out instead of stopping dead.
	flush(RING_OUT);
	return { buffer: await ctx.startRendering(), times };
}

/** Plays a rendered take; returns a stop function. */
export function playBuffer(buffer: AudioBuffer, onEnd: () => void): () => void {
	unlock();
	if (!A.ctx || !A.master) {
		onEnd();
		return () => {};
	}
	const src = A.ctx.createBufferSource();
	src.buffer = buffer;
	src.connect(A.master);
	src.onended = onEnd;
	src.start();
	return () => {
		src.onended = null;
		try {
			src.stop();
		} catch {
			// already ended
		}
	};
}

export const audioNow = () => A.ctx?.currentTime ?? 0;

/** 16-bit mono WAV of a rendered take, for download and share. */
export function toWav(buffer: AudioBuffer): Blob {
	// Mono: the channels mixed down, so the backing track's stereo both ends up in the file.
	const data = new Float32Array(buffer.length);
	for (let c = 0; c < buffer.numberOfChannels; c++) {
		const ch = buffer.getChannelData(c);
		for (let i = 0; i < ch.length; i++) data[i] += ch[i] / buffer.numberOfChannels;
	}
	const view = new DataView(new ArrayBuffer(44 + data.length * 2));
	const str = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
	str(0, "RIFF");
	view.setUint32(4, 36 + data.length * 2, true);
	str(8, "WAVEfmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, 1, true);
	view.setUint32(24, buffer.sampleRate, true);
	view.setUint32(28, buffer.sampleRate * 2, true);
	view.setUint16(32, 2, true);
	view.setUint16(34, 16, true);
	str(36, "data");
	view.setUint32(40, data.length * 2, true);
	for (let i = 0; i < data.length; i++) view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
	return new Blob([view], { type: "audio/wav" });
}
