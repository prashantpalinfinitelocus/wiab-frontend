"use client";

import { useSyncExternalStore } from "react";

const DAY = 24 * 60 * 60 * 1000;
// Re-read once a minute: enough for a count of days.
const subscribe = (onChange: () => void) => {
	const timer = window.setInterval(onChange, 60_000);
	return () => window.clearInterval(timer);
};

/** Whole days left until `until` (an ISO time), counted on the player's clock: blank on the server, so a prerendered
 * page never shows a stale count. */
const SpaceCountdown = ({ until, className }: { until: string; className?: string }) => {
	const days = useSyncExternalStore(
		subscribe,
		() => Math.max(0, Math.ceil((Date.parse(until) - Date.now()) / DAY)),
		() => null,
	);
	return <span className={className}>{days ?? " "}</span>;
};

export default SpaceCountdown;
