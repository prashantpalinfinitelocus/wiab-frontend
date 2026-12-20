"use client";

import StatusDialog, { StatusAction } from "@/app/components/StatusDialog/StatusDialog";

/** Game didn't load (Figma 2484:51471): the Fresh Tap page failed to render, e.g. the API was unreachable. */
export default function FreshTapError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
	return (
		<StatusDialog status="game">
			<StatusAction onClick={reset}>Try again</StatusAction>
			<StatusAction secondary href="/games">
				Back to games
			</StatusAction>
		</StatusDialog>
	);
}
