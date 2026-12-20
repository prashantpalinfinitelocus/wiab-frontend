"use server";

import { revalidatePath } from "next/cache";

import { backend, run } from "@/app/lib/server/api";
import type { GameState, Lobby, Tap } from "@/app/lib/api-types";

const MAX_TAPS = 24;
const ID = /^[0-9a-f-]{36}$/;

const path = (id: string, action: string) => {
	if (!ID.test(id)) throw new Error("bad game id");
	return `/game/sessions/${id}/${action}`;
};

export async function lobbyAction() {
	return run(() => backend<Lobby>("/game/lobby", { auth: true, refresh: true }));
}

export async function startGameAction(captchaToken = "") {
	return run(() => backend<GameState>("/game/sessions", { method: "POST", auth: true, refresh: true, body: { captcha_token: captchaToken } }));
}

/** The game loop's only call. The server decides everything; the client just reports taps. */
export async function syncGameAction(id: string, seq: number, taps: Tap[]) {
	const clean = taps.slice(0, MAX_TAPS).map((t) => ({ b: String(t.b).slice(0, 20), t: Math.max(0, Math.round(Number(t.t) || 0)) }));
	return run(() => backend<GameState>(path(id, "sync"), { method: "POST", auth: true, body: { seq, taps: clean } }));
}

export async function pauseGameAction(id: string) {
	return run(() => backend<GameState>(path(id, "pause"), { method: "POST", auth: true }));
}

export async function resumeGameAction(id: string) {
	return run(() => backend<GameState>(path(id, "resume"), { method: "POST", auth: true }));
}

export async function finishGameAction(id: string) {
	return run(() => backend<GameState>(path(id, "finish"), { method: "POST", auth: true, refresh: true }));
}

/** A run ended: drop every cached page so My wins, the leaderboard and the header show the new points. */
export async function forgetPagesAction() {
	revalidatePath("/", "layout");
}
