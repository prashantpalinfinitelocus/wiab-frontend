"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Prefetches routes as soon as the component mounts (or `when` turns true), so tapping their links commits the new
 * page at once and only its data streams in. `<Link>`'s own viewport prefetch didn't fire for the fixed shell
 * (header, bottom nav, menu) on the deployed site, which left a 0.4–1 s wait on the first tap of each tab.
 * It runs again after every navigation: the page you landed on (often Home) was skipped the first time, and
 * prefetched pages expire from the client cache.
 */
export const usePrefetch = (hrefs: readonly string[], when = true) => {
	const router = useRouter();
	const pathname = usePathname();
	const key = hrefs.join("|");
	useEffect(() => {
		if (!when) return;
		// After first paint and hydration, so it never competes with the page that is loading.
		const id = window.setTimeout(() => key.split("|").forEach((href) => href !== pathname && router.prefetch(href)), 300);
		return () => window.clearTimeout(id);
	}, [router, key, when, pathname]);
};
