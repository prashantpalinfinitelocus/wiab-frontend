import Image from "next/image";

import type { Referral } from "@/app/lib/api-types";
import { maskedMobile } from "@/app/lib/referral";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const friend = asset("/profile2/ic-friend.svg");

type ReferralListProps = {
	className?: string;
	referrals: Referral[];
};

/** My invites (Figma 3835:21558): masked number and a Joined +N or Pending chip per friend. */
const ReferralList = ({ className, referrals }: ReferralListProps) => (
	<ul className={cn("flex flex-col gap-[0.8rem]", className)}>
		{referrals.map((referral) => {
			const joined = referral.status === "accepted";
			return (
				<li key={referral.id} className="flex items-center gap-[1.2rem] rounded-[1.2rem] border border-profile-ink/12 p-[1.2rem]">
					<span className="flex size-[3.2rem] shrink-0 items-center justify-center rounded-full bg-profile-green/12">
						<Image src={friend} alt="" className="size-[2rem]" />
					</span>
					<Text Tag="span" className="min-w-0 flex-1 truncate font-aktiv text-[1.4rem] leading-[2rem] font-bold text-profile-ink">
						{maskedMobile(referral.mobile)}
					</Text>
					<Text
						Tag="span"
						className={cn(
							"rounded-full px-[1rem] py-[0.4rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold whitespace-nowrap",
							joined ? "bg-profile-green text-white" : "bg-profile-yellow text-profile-ink",
						)}
					>
						{joined ? `Joined +${referral.points}` : "Pending"}
					</Text>
				</li>
			);
		})}
	</ul>
);

export default ReferralList;
