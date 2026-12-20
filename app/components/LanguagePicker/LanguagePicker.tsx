"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";

type LanguagePickerProps = {
	className?: string;
	/** header: the 32px Nav/Top pill (Figma 3541:4054); menu: the 36px drawer pill (Figma 3781:24398). */
	size?: "header" | "menu";
};

/** ENG pill and the language dropdown (Figma D1c 3703:15805). English is the only language with copy; Hindi is
 * listed but disabled until its copy exists. */
const LanguagePicker = ({ className, size = "header" }: LanguagePickerProps) => {
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;
		const close = (event: PointerEvent) => {
			if (!ref.current?.contains(event.target as Node)) setOpen(false);
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setOpen(false);
		};
		document.addEventListener("pointerdown", close);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", close);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [open]);

	return (
		<div ref={ref} className={cn("relative", className)}>
			<button
				type="button"
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-label="Language: English"
				onClick={() => setOpen((o) => !o)}
				className={cn(
					"flex items-center rounded-full bg-white text-sprite-ink",
					size === "header" ? "h-[3.2rem] gap-[0.8rem] px-[0.8rem] lg:h-[4.2rem]" : "h-[3.6rem] gap-[0.4rem] px-[1.2rem]",
				)}
			>
				<Text
					Tag="span"
					className={cn(
						"font-aktiv font-bold",
						size === "header" ? "text-[1.2rem] leading-[1.6rem] lg:text-[1.6rem] lg:leading-[2.1rem]" : "text-[1.4rem] leading-[2rem]",
					)}
				>
					ENG
				</Text>
				<Icon
					name="chevron-down"
					className={cn("transition-transform", size === "header" ? "size-[1.4rem]" : "size-[1.6rem]", open && "rotate-180")}
				/>
			</button>
			{open && (
				<ul
					role="listbox"
					aria-label="Language"
					className={cn(
						"absolute right-0 z-10 flex w-[16.8rem] flex-col gap-[0.4rem] rounded-[2rem] bg-white p-[0.8rem] shadow-[0_0.8rem_2rem_rgba(0,51,26,0.2)]",
						// Figma: 2.2rem under the pill, its right edge 1.4rem past the pill (the bar's edge).
						size === "header" ? "top-[calc(100%+2.2rem)] -right-[1.4rem]" : "top-[calc(100%+0.8rem)]",
					)}
				>
					<li
						role="option"
						aria-selected
						className="flex h-[4.8rem] items-center gap-[0.8rem] rounded-[1.2rem] bg-sprite-green/12 px-[1.2rem]"
					>
						<span className="flex min-w-0 flex-1 flex-col">
							<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2.4rem] font-bold text-sprite-ink">
								English
							</Text>
							<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-sprite-ink/70">
								Selected
							</Text>
						</span>
						<Icon name="check" className="size-[2rem] text-sprite-green" />
					</li>
					<li
						role="option"
						aria-selected={false}
						aria-disabled
						lang="hi"
						className="flex h-[4.8rem] cursor-not-allowed items-center rounded-[1.2rem] px-[1.2rem] opacity-55"
					>
						<span className="flex min-w-0 flex-1 flex-col">
							<Text Tag="span" className="text-[1.6rem] leading-[2.4rem] font-semibold text-sprite-ink">
								हिंदी
							</Text>
							<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-sprite-ink/70">
								<span lang="en">Hindi · Coming soon</span>
							</Text>
						</span>
					</li>
				</ul>
			)}
		</div>
	);
};

export default LanguagePicker;
