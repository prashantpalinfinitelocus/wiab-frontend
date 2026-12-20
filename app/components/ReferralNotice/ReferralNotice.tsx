"use client";

import { useEffect, useId, useRef, useState } from "react";

import MenuDialog from "@/app/components/MenuDialog/MenuDialog";
import { primaryButton } from "@/app/components/StatusDialog/StatusDialog";
import { markReferralsSeen } from "@/app/lib/referral";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";

type ReferralNoticeProps = {
	className?: string;
	/** Friends who applied the player's code since the last notice (unseen_accepted). */
	count: number;
	rewardPoints: number;
};

/** My wins: "+10 Chill Points! Your friend joined using your invite code." once per new join, then marks them seen. */
const ReferralNotice = ({ className, count, rewardPoints }: ReferralNoticeProps) => {
	const titleId = useId();
	// Fixed at first render: marking seen re-renders the page with count 0, which must not close the popup.
	const [shown] = useState(count);
	const [open, setOpen] = useState(count > 0);
	const marked = useRef(false);

	useEffect(() => {
		if (shown <= 0 || marked.current) return;
		marked.current = true;
		void markReferralsSeen();
	}, [shown]);

	if (shown <= 0) return null;
	return (
		<MenuDialog
			open={open}
			onClose={() => setOpen(false)}
			labelledBy={titleId}
			scrimClassName="bg-overlay-green/55 backdrop-blur-[0.4rem]"
			className={cn("pt-[3.2rem] pb-[2.4rem]", className)}
		>
			<span className="flex size-[5.6rem] items-center justify-center rounded-full bg-tag-yellow text-green-ink">
				<Icon name="points" className="size-[2.8rem]" />
			</span>
			<Heading Tag="h2" id={titleId} className="text-center font-aktiv text-[2.8rem] leading-[3.2rem] font-black text-green-ink italic">
				+{shown * rewardPoints} Chill Points!
			</Heading>
			<Text className="text-center font-aktiv text-[1.4rem] leading-[1.8rem] font-medium text-muted">
				{shown === 1 ? "Your friend joined using your invite code." : `${shown} friends joined using your invite code.`}
			</Text>
			<button type="button" onClick={() => setOpen(false)} className={cn(primaryButton, "mt-[0.8rem]")}>
				Awesome
			</button>
		</MenuDialog>
	);
};

export default ReferralNotice;
