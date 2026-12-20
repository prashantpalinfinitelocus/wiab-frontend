"use client";

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";

import MenuDialog from "@/app/components/MenuDialog/MenuDialog";
import { useCloseRoute } from "@/app/lib/useCloseRoute";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon, { type IconName } from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const title = asset("/chrome/t-contact-us.png");

export type ContactDetails = {
	email: string;
	/** As displayed, e.g. "1800 180 2653". */
	phone: string;
	/** Helpline hours, one line each. */
	hours: string[];
};

/** The helpline, shown in the menu's pop-up and on /contact. */
export const contactDetails: ContactDetails = {
	email: "indiahelpline@coca-cola.com",
	phone: "1800 180 2653",
	hours: ["9:00 am to 9:00 pm, Monday to Saturday", "9:00 am to 6:00 pm, Sunday"],
};

type MenuContactDialogProps = {
	className?: string;
	contact?: ContactDetails;
	/** Controlled by the menu; without these it is the /contact route, and closing goes back. */
	open?: boolean;
	onClose?: () => void;
};

const Row = ({ icon, label, href, value, note }: { icon: IconName; label: string; href: string; value: string; note: string[] }) => (
	<div className="flex w-full items-center gap-[1.2rem] py-[1.6rem] text-left">
		<span className="flex size-[4.4rem] shrink-0 items-center justify-center rounded-full bg-sprite-yellow text-sprite-ink">
			<Icon name={icon} className="size-[2rem]" />
		</span>
		<div className="flex min-w-0 flex-1 flex-col gap-[0.2rem]">
			<Text className="font-aktiv text-[1.6rem] leading-[2.2rem] font-bold text-sprite-ink">{label}</Text>
			<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-bold break-words text-sprite-green">
				<a href={href}>{value}</a>
			</Text>
			{note.map((line) => (
				<Text key={line} className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-sprite-ink">
					{line}
				</Text>
			))}
		</div>
	</div>
);

/** Contact us (Figma M4 3703:12435): a pop-up with the helpline email and phone. */
const MenuContactDialog = ({ className, contact = contactDetails, open, onClose }: MenuContactDialogProps) => {
	const titleId = useId();
	const closeRoute = useCloseRoute();
	const close = onClose ?? closeRoute;

	return (
		<MenuDialog open={open ?? true} onClose={close} labelledBy={titleId} variant="popup" className={cn(className)}>
			<Heading Tag="h2" id={titleId} className="-mt-[0.4rem] flex h-[3.6rem] items-center">
				<Image src={title} alt="Contact us" style={{ height: `${title.height / 30}rem` }} className="w-auto" />
			</Heading>
			<Text className="font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-sprite-ink">
				Questions about your code, points or rewards? Reach us here.
			</Text>
			<div className="flex w-full flex-col divide-y divide-sprite-ink/12">
				<Row icon="mail" label="Email us" href={`mailto:${contact.email}`} value={contact.email} note={["Replies within 48 hours"]} />
				<Row
					icon="phone"
					label="Call the helpline"
					href={`tel:${contact.phone.replaceAll(" ", "")}`}
					value={contact.phone}
					note={contact.hours}
				/>
			</div>
			<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-sprite-ink">
				<Link href="/terms" onClick={onClose} className="underline decoration-sprite-green underline-offset-2">
					*T&amp;C apply
				</Link>
			</Text>
		</MenuDialog>
	);
};

export default MenuContactDialog;
