"use server";

import { backend, run } from "@/app/lib/server/api";
import type { GameState, Tap } from "@/app/lib/api-types";

// The /game page's game actions: the same API as app/actions/game.ts, played on a guest pass instead of a login.
// Guest runs earn no points and never reach a leaderboard (the API marks them).

const MAX_TAPS = 24;
const ID = /^[0-9a-f-]{36}$/;
const guest = { auth: true, guest: true } as const;

const path = (id: string, action: string) => {
	if (!ID.test(id)) throw new Error("bad game id");
	return `/game/sessions/${id}/${action}`;
};

export async function startGuestGameAction(captchaToken = "") {
	return run(() => backend<GameState>("/game/sessions", { method: "POST", ...guest, refresh: true, body: { captcha_token: captchaToken } }));
}

export async function syncGuestGameAction(id: string, seq: number, taps: Tap[]) {
	const clean = taps.slice(0, MAX_TAPS).map((t) => ({ b: String(t.b).slice(0, 20), t: Math.max(0, Math.round(Number(t.t) || 0)) }));
	return run(() => backend<GameState>(path(id, "sync"), { method: "POST", ...guest, body: { seq, taps: clean } }));
}

export async function pauseGuestGameAction(id: string) {
	return run(() => backend<GameState>(path(id, "pause"), { method: "POST", ...guest }));
}

export async function resumeGuestGameAction(id: string) {
	return run(() => backend<GameState>(path(id, "resume"), { method: "POST", ...guest }));
}

export async function finishGuestGameAction(id: string) {
	return run(() => backend<GameState>(path(id, "finish"), { method: "POST", ...guest }));
}
