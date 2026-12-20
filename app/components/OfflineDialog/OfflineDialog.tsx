"use client";

import { useState, useSyncExternalStore } from "react";

import StatusDialog, { StatusAction } from "@/app/components/StatusDialog/StatusDialog";

const subscribe = (onChange: () => void) => {
	window.addEventListener("online", onChange);
	window.addEventListener("offline", onChange);
	return () => {
		window.removeEventListener("online", onChange);
		window.removeEventListener("offline", onChange);
	};
};

/** You're offline (Figma 2484:43827): shows while the browser has no network, until closed. */
const OfflineDialog = () => {
	const online = useSyncExternalStore(
		subscribe,
		() => navigator.onLine,
		() => true,
	);
	// Closing hides it for this outage only: the next one shows it again.
	const [closedWhileOffline, setClosedWhileOffline] = useState(false);
	if (online) {
		if (closedWhileOffline) setClosedWhileOffline(false);
		return null;
	}
	if (closedWhileOffline) return null;

	return (
		<StatusDialog status="offline">
			<StatusAction onClick={() => window.location.reload()}>Retry</StatusAction>
			<StatusAction secondary onClick={() => setClosedWhileOffline(true)}>
				Close
			</StatusAction>
		</StatusDialog>
	);
};

export default OfflineDialog;
