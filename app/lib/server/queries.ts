import "server-only";

import { ApiError, backend, newGuestPass } from "./api";
import { hasSession, readGuestToken } from "./session";
import type { Awards, Leaderboard, LeaderboardPeriod, LeaderboardWinners, Lobby, Referrals, User, Wins } from "@/app/lib/api-types";

/** Reads for Server Components. They cannot set cookies, so an expired token reads as logged out. */

async function orNull<T>(fn: () => Promise<T>): Promise<T | null> {
	try {
		return await fn();
	} catch (err) {
		if (err instanceof ApiError && (err.status === 401 || err.status === 403)) return null;
		throw err;
	}
}

export async function getMe(): Promise<User | null> {
	if (!(await hasSession())) return null;
	return orNull(() => backend<User>("/me", { auth: true }));
}

export async function getWins(): Promise<Wins | null> {
	if (!(await hasSession())) return null;
	return orNull(() => backend<Wins>("/me/wins", { auth: true }));
}

/** The player's referrals. Optional on every page, so any failure reads as none. */
export async function getReferrals(): Promise<Referrals | null> {
	if (!(await hasSession())) return null;
	try {
		return await backend<Referrals>("/referrals", { auth: true });
	} catch (err) {
		if (!(err instanceof ApiError)) console.error("referrals read failed", err);
		return null;
	}
}

/** The /game lobby on the visitor's guest pass, or on a one-off pass before the first run (a render can't store
 * one; START does). */
export async function getGuestLobby(): Promise<Lobby | null> {
	if (await readGuestToken()) {
		const lobby = await orNull(() => backend<Lobby>("/game/lobby", { auth: true, guest: true }));
		if (lobby) return lobby;
	}
	const token = await newGuestPass(false);
	return token ? orNull(() => backend<Lobby>("/game/lobby", { auth: true, token })) : null;
}

export async function getLobby(): Promise<Lobby | null> {
	if (!(await hasSession())) return null;
	return orNull(() => backend<Lobby>("/game/lobby", { auth: true }));
}

/** A public read that also ranks the viewer when signed in; an expired token falls back to the anonymous read. */
async function publicRead<T>(path: string): Promise<T> {
	const signedIn = await hasSession();
	try {
		return await backend<T>(path, { auth: signedIn });
	} catch (err) {
		if (signedIn && err instanceof ApiError && err.status === 401) return backend<T>(path);
		throw err;
	}
}

/** The board of the period containing `on` (an IST day, YYYY-MM-DD); without it, the live board. */
export async function getLeaderboard(period: LeaderboardPeriod, on?: string): Promise<Leaderboard> {
	const q = new URLSearchParams({ period });
	if (on) q.set("on", on);
	return publicRead<Leaderboard>(`/leaderboard?${q}`);
}

/** Top places of every closed period of this kind, newest first. */
export async function getWinners(period: LeaderboardPeriod): Promise<LeaderboardWinners> {
	return publicRead<LeaderboardWinners>(`/leaderboard/winners?period=${period}`);
}

/** The player's prizes, newest first. */
export async function getAwards(): Promise<Awards | null> {
	if (!(await hasSession())) return null;
	return orNull(() => backend<Awards>("/me/awards", { auth: true }));
}
