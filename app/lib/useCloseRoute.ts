"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

/** Close for a full-screen route (menu pages, Contact us): go back to where the
 * user came from, or home if the page was opened directly. */
export function useCloseRoute() {
	const router = useRouter();

	return useCallback(() => {
		if (window.history.length > 1) router.back();
		else router.push("/");
	}, [router]);
}
