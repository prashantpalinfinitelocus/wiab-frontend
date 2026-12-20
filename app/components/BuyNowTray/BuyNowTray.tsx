"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";

import { useTray } from "@/app/components/Shell/Shell";
import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import { asset } from "@/app/lib/assets";

const amazon = asset("/home3/store-amazon.webp");
const bigbasket = asset("/home3/store-bigbasket.webp");
const blinkit = asset("/home3/store-blinkit.webp");
const flipkart = asset("/home3/store-flipkart.webp");
const instamart = asset("/home3/store-instamart.webp");

/** A store's logo is exported with its drop shadow, so the image is larger than the 4rem button it sits in. */
type Store = { name: string; href: string; logo: StaticImageData };

// The stores, left to right as in Figma; each opens its Sprite search in a new tab.
const stores: Store[] = [
	{ name: "Blinkit", href: "https://blinkit.com/s/?q=sprite", logo: blinkit },
	{ name: "Amazon", href: "https://www.amazon.in/s?k=sprite+soft+drink", logo: amazon },
	{ name: "bigbasket", href: "https://www.bigbasket.com/ps/?q=sprite", logo: bigbasket },
	{ name: "Flipkart", href: "https://www.flipkart.com/search?q=sprite%20soft%20drink", logo: flipkart },
	{ name: "Swiggy Instamart", href: "https://www.swiggy.com/instamart/search?query=sprite", logo: instamart },
];

/** Buy now tray (Figma 3625:258847, close 3677:8085): a frosted pill of store logos that pops up from the bottom nav's
 * BUY NOW, with a close button half outside its top right corner. Closes on the button, a tap anywhere else, Escape,
 * when a store is picked or when the page changes. */
const BuyNowTray = ({ className }: { className?: string }) => {
	const { open: trayOpen, close: closeTray } = useTray();
	const tray = useRef<HTMLElement>(null);

	useEffect(() => {
		if (!trayOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") closeTray();
		};
		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as Element | null;
			// BUY NOW itself toggles the tray, so it is left alone here.
			if (tray.current?.contains(target) || target?.closest("[data-buy-now]")) return;
			closeTray();
		};
		document.addEventListener("keydown", onKeyDown);
		document.addEventListener("pointerdown", onPointerDown, true);
		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.removeEventListener("pointerdown", onPointerDown, true);
		};
	}, [trayOpen, closeTray]);

	return (
		<nav
			ref={tray}
			id="buy-now-tray"
			aria-label="Buy Sprite online"
			inert={!trayOpen}
			className={cn(
				"absolute flex h-[6.4rem] w-[33.2rem] origin-[70%_100%] items-center gap-[1.2rem] rounded-full px-[1.6rem]",
				"bg-linear-to-b from-white/70 to-tray-ice/50 backdrop-blur-[3.2rem]",
				"shadow-[inset_0_0.1rem_0_rgba(255,255,255,0.9),0_0.6rem_1.6rem_rgba(31,77,153,0.08)]",
				"transition-[opacity,scale,translate] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1.2)]",
				trayOpen ? "scale-100 opacity-100" : "pointer-events-none translate-y-[1.4rem] scale-92 opacity-0",
				className,
			)}
		>
			{stores.map((store) => (
				<a
					key={store.name}
					href={store.href}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`Buy on ${store.name}`}
					onClick={closeTray}
					className="relative size-[4rem] shrink-0 rounded-full drop-shadow-[0_0.3rem_0.8rem_rgba(31,77,153,0.12)] active:scale-95"
				>
					<Image
						src={store.logo}
						alt=""
						sizes="5.64rem"
						className="absolute top-[-0.5rem] left-[-0.8rem] size-[5.64rem] max-w-none"
					/>
				</a>
			))}
			<button
				type="button"
				aria-label="Close"
				onClick={closeTray}
				className="absolute -top-[1.6rem] -right-[0.3rem] flex size-[3.2rem] items-center justify-center rounded-full border border-sprite-ink/15 bg-white text-sprite-ink shadow-[0_0.2rem_0.8rem_rgba(0,51,26,0.18)]"
			>
				<Icon name="close" className="size-[2rem]" />
			</button>
		</nav>
	);
};

export default BuyNowTray;
