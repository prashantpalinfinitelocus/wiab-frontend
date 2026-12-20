"use client";

import Image from "next/image";
import { useActionState, useId } from "react";

import MenuDialog from "@/app/components/MenuDialog/MenuDialog";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const title = asset("/chrome/t-log-out.png");

type MenuLogoutDialogProps = {
	open: boolean;
	/** "Cancel" or the close button. */
	onClose: () => void;
	/** Runs the logout; the dialog shows its pending state meanwhile. */
	onConfirm: () => Promise<void>;
};

const cta = "flex h-[5.2rem] w-full items-center justify-center rounded-full disabled:opacity-60";
const ctaText = "font-aktiv text-[1.6rem] leading-[2rem] font-black uppercase";

/** Log out confirm (Figma M3 3703:9468): a pop-up over the menu. */
const MenuLogoutDialog = ({ open, onClose, onConfirm }: MenuLogoutDialogProps) => {
	const titleId = useId();
	const [, formAction, pending] = useActionState(async () => {
		await onConfirm();
		return null;
	}, null);

	return (
		<MenuDialog open={open} onClose={pending ? () => {} : onClose} labelledBy={titleId} variant="popup">
			<span className="flex size-[6.4rem] items-center justify-center rounded-full bg-sprite-yellow text-sprite-ink">
				<Icon name="log-out" className="size-[2.8rem]" />
			</span>
			<Heading Tag="h2" id={titleId} className="flex h-[3.6rem] items-center">
				<Image src={title} alt="Log out?" style={{ height: `${title.height / 30}rem` }} className="w-auto" />
			</Heading>
			<Text className="font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-sprite-ink">
				Your Chill Points and wins stay safe. Log back in anytime with your mobile number.
			</Text>
			<form action={formAction} className="w-full">
				<button type="submit" disabled={pending} className={cn(cta, "bg-sprite-green text-white")}>
					<Text Tag="span" className={ctaText}>
						{pending ? "Logging out…" : "Log out"}
					</Text>
				</button>
			</form>
			<button type="button" onClick={onClose} disabled={pending} className={cn(cta, "border-[0.2rem] border-sprite-green bg-white text-sprite-green")}>
				<Text Tag="span" className={ctaText}>
					Cancel
				</Text>
			</button>
		</MenuDialog>
	);
};

export default MenuLogoutDialog;
