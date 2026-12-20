"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

import PlateCard from "@/app/components/PlateCard/PlateCard";
import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import { asset } from "@/app/lib/assets";

const frostBg = asset("/chrome/frost-bg.webp");

type MenuDialogProps = {
	className?: string;
	open: boolean;
	onClose: () => void;
	/** id of the dialog's title. */
	labelledBy: string;
	/** sheet: a plain white sheet over `scrimClassName`. popup: the final flows' pop-up (Figma M3 3703:9468, M4
	 * 3703:12435): a white card on tilted yellow and green plates over the blue frost, with a round close button. */
	variant?: "sheet" | "popup";
	/** Scrim colour of the sheet (e.g. solid ink, black 55%). The popup always uses the blue frost. */
	scrimClassName?: string;
	children: ReactNode;
};

/** Centred dialog covering the whole mobile column. Escape or the scrim closes it. */
const MenuDialog = ({ className, open, onClose, labelledBy, variant = "sheet", scrimClassName, children }: MenuDialogProps) => {
	const sheetRef = useRef<HTMLDivElement>(null);
	const onCloseRef = useRef(onClose);
	useEffect(() => {
		onCloseRef.current = onClose;
	});

	useEffect(() => {
		if (!open) return;
		sheetRef.current?.focus();
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onCloseRef.current();
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [open]);

	const popup = variant === "popup";

	return (
		<div
			inert={!open}
			className={cn(
				"fixed inset-0 z-50 mx-auto flex w-full items-center justify-center transition-[opacity,visibility] duration-200 ease-out starting:opacity-0 md:max-w-[39rem] lg:max-w-none",
				popup ? "px-[2.4rem]" : "px-[2rem]",
				open ? "visible opacity-100" : "invisible opacity-0",
			)}
		>
			<div aria-hidden className={cn("absolute inset-0 overflow-hidden", !popup && scrimClassName)} onClick={onClose}>
				{popup && <Image src={frostBg} alt="" sizes="39rem" className="size-full object-cover object-top opacity-92" />}
			</div>
			<div
				ref={sheetRef}
				role="dialog"
				aria-modal="true"
				aria-labelledby={labelledBy}
				tabIndex={-1}
				className={cn("relative w-full outline-none lg:max-w-[56rem]", !popup && "flex flex-col items-center gap-[1.2rem] overflow-hidden rounded-[1rem] bg-white px-[2.4rem]", !popup && className)}
			>
				{popup ? (
					<PlateCard
						radiusClassName="rounded-[2.8rem]"
						yellow={{ x: "0.55rem", y: "0.8rem", rotate: "2deg" }}
						green={{ x: "-0.4rem", y: "0.65rem", rotate: "-1.5deg" }}
						className={cn("flex flex-col items-center gap-[1.6rem] p-[2.4rem] text-center", className)}
					>
						<div className="flex w-full justify-end">
							<button
								type="button"
								aria-label="Close"
								onClick={onClose}
								className="flex size-[4rem] items-center justify-center rounded-full bg-sprite-ink/6 text-sprite-ink"
							>
								<Icon name="close" className="size-[2rem]" />
							</button>
						</div>
						{children}
					</PlateCard>
				) : (
					children
				)}
			</div>
		</div>
	);
};

export default MenuDialog;
