"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Tray = { open: boolean; path: string };

/** Nav/Top colour (Figma 3541:4126): green over blue or photo backdrops and the inner pages' green band, white over
 * green backdrops (home, Welcome back), blue where a page asks for it. */
export type HeaderTone = "green" | "white" | "blue";

type ToneOverride = { tone: HeaderTone; path: string } | null;

const ShellContext = createContext<{
	tray: Tray;
	setTray: (tray: Tray) => void;
	tone: ToneOverride;
	setTone: (tone: ToneOverride) => void;
}>({
	tray: { open: false, path: "" },
	setTray: () => {},
	tone: null,
	setTone: () => {},
});

const here = () => window.location.pathname;

/** Opens the Buy now tray (menu Shop now). Safe to call from event handlers only. */
export const useOpenTray = () => {
	const { setTray } = useContext(ShellContext);
	return () => setTray({ open: true, path: here() });
};

/** The Buy now tray's state for the bottom nav: it counts as closed once the page has changed. */
export const useTray = () => {
	const { tray, setTray } = useContext(ShellContext);
	const pathname = usePathname();
	const open = tray.open && tray.path === pathname;
	return {
		open,
		toggle: () => setTray({ open: !open, path: pathname }),
		close: () => setTray({ open: false, path: pathname }),
	};
};

/** The header tone a page asked for, or null for the default. It lapses when the page changes. */
export const useHeaderToneOverride = (): HeaderTone | null => {
	const { tone } = useContext(ShellContext);
	const pathname = usePathname();
	return tone && tone.path === pathname ? tone.tone : null;
};

/** Sets the header's colour while mounted, e.g. `useHeaderTone(scrolled ? "white" : "green")`. */
export const useHeaderTone = (tone: HeaderTone) => {
	const { setTone } = useContext(ShellContext);
	const pathname = usePathname();
	useEffect(() => {
		setTone({ tone, path: pathname });
		return () => setTone(null);
	}, [tone, pathname, setTone]);
};

/** Renders nothing; sets the header's colour for the page it is on (`<HeaderTone tone="white" />`). */
export const HeaderTone = ({ tone }: { tone: HeaderTone }) => {
	useHeaderTone(tone);
	return null;
};

/** Client state shared by the header, menu and bottom nav: the Buy now tray and the header tone. */
const Shell = ({ children }: { children: ReactNode }) => {
	const [tray, setTray] = useState<Tray>({ open: false, path: "" });
	const [tone, setTone] = useState<ToneOverride>(null);
	return <ShellContext.Provider value={{ tray, setTray, tone, setTone }}>{children}</ShellContext.Provider>;
};

export default Shell;
