import "server-only";

import { headers } from "next/headers";

import { serverEnv } from "./env";
import { readAccessToken, readGuestToken, readRefreshToken, writeGuestPass, writeSession, type GuestPass, type SessionTokens } from "./session";

type Envelope<T> = { success: boolean; data?: T; error?: { code: string; message: string } };

/** A failed backend call. `code` is the API's stable error code (OTP_INVALID, GAME_OVER, …). */
export class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
		readonly code: string,
		readonly data?: unknown,
	) {
		super(message);
	}
}

type Options = {
	method?: "GET" | "POST" | "PUT";
	body?: unknown;
	/** Send the user's access token. */
	auth?: boolean;
	/** On an expired access token, refresh once and retry. Only where cookies may be set (Server Actions). */
	refresh?: boolean;
	/** Send the /game guest pass instead of the user's token; with `refresh`, a missing or expired pass is renewed. */
	guest?: boolean;
	/** Send this token as is (a one-off guest pass a page render read with). */
	token?: string;
};

/** The player's IP as the edge saw it, so the API rate-limits players, not this server. */
async function clientIp(): Promise<string | undefined> {
	const h = await headers();
	const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
	return forwarded || h.get("x-real-ip") || undefined;
}

async function send<T>(path: string, opts: Options, token?: string): Promise<{ status: number; body: Envelope<T> }> {
	const h: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
	if (token) h.Authorization = `Bearer ${token}`;
	const ip = await clientIp();
	if (ip) h[serverEnv.clientIpHeader] = ip;
	const res = await fetch(`${serverEnv.apiBaseUrl}${path}`, {
		method: opts.method ?? "GET",
		headers: h,
		body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
		cache: "no-store",
		signal: AbortSignal.timeout(serverEnv.requestTimeoutMs),
	});
	const body = (await res.json().catch(() => ({ success: false }))) as Envelope<T>;
	return { status: res.status, body };
}

async function refreshTokens(): Promise<string | undefined> {
	const refresh = await readRefreshToken();
	if (!refresh) return undefined;
	const { status, body } = await send<SessionTokens>("/auth/refresh", { method: "POST", body: { refresh_token: refresh } });
	if (status !== 200 || !body.data) return undefined;
	await writeSession(body.data);
	return body.data.access_token;
}

/** A new guest pass. `keep` stores it in the /game cookie (Server Actions only; a page render can't set cookies). */
export async function newGuestPass(keep: boolean): Promise<string | undefined> {
	const { status, body } = await send<GuestPass>("/auth/guest", { method: "POST" });
	if (status !== 200 || !body.data) return undefined;
	if (keep) await writeGuestPass(body.data);
	return body.data.access_token;
}

/** Calls the Go API from the server and unwraps its envelope. Throws ApiError on failure. */
export async function backend<T>(path: string, opts: Options = {}): Promise<T> {
	const read = opts.guest ? readGuestToken : readAccessToken;
	const renew = opts.guest ? () => newGuestPass(true) : refreshTokens;
	let token = opts.token ?? (opts.auth ? await read() : undefined);
	if (opts.auth && !token && opts.refresh) token = await renew();
	if (opts.auth && !token) throw new ApiError("Please log in to continue.", 401, "UNAUTHORIZED");

	let { status, body } = await send<T>(path, opts, token);
	if (status === 401 && opts.auth && opts.refresh) {
		const fresh = await renew();
		if (fresh) ({ status, body } = await send<T>(path, opts, fresh));
	}
	if (status >= 200 && status < 300 && body.success) return body.data as T;
	throw new ApiError(
		body.error?.message ?? "Something went wrong. Please try again.",
		status,
		body.error?.code ?? "INTERNAL_ERROR",
		body.data,
	);
}

/** The result shape every Server Action returns: never throws across the wire, so no stack leaks to the browser. */
export type ActionResult<T> = { ok: true; data: T } | { ok: false; code: string; message: string; status: number; data?: unknown };

export async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
	try {
		return { ok: true, data: await fn() };
	} catch (err) {
		if (err instanceof ApiError) return { ok: false, code: err.code, message: err.message, status: err.status, data: err.data };
		console.error("backend call failed", err);
		return { ok: false, code: "UNAVAILABLE", message: "Something went wrong. Please try again.", status: 503 };
	}
}
