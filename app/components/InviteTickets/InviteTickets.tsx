import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

export type TicketState = "joined" | "sent" | "open";

type InviteTicketsProps = {
	className?: string;
	/** One per daily invite, in order: joined, sent (waiting) or open. */
	tickets: TicketState[];
	rewardPoints: number;
};

const label: Record<TicketState, string> = { joined: "Joined", sent: "Waiting", open: "Invite" };

/** Today's 5 invites as perforated tickets (Figma invite ticket / joined, sent, open). */
const InviteTickets = ({ className, tickets, rewardPoints }: InviteTicketsProps) => (
	<ol aria-label="Today’s invites" className={cn("flex justify-between gap-[0.8rem]", className)}>
		{tickets.map((state, i) => (
			<li
				key={i}
				aria-label={`Invite ${i + 1}: ${label[state]}`}
				className={cn(
					"relative flex h-[7.6rem] min-w-0 flex-1 flex-col items-center rounded-[1rem] font-aktiv",
					// Notches: white discs cut into both sides at the perforation.
					"before:absolute before:top-[4.6rem] before:-left-[0.6rem] before:size-[1.2rem] before:rounded-full before:bg-white",
					"after:absolute after:top-[4.6rem] after:-right-[0.6rem] after:size-[1.2rem] after:rounded-full after:bg-white",
					state === "joined" && "bg-profile-green text-white",
					state === "sent" && "border-[0.15rem] border-dashed border-profile-sage bg-white text-profile-ink",
					state === "open" && "bg-profile-yellow text-profile-ink",
				)}
			>
				<span aria-hidden className="flex h-[5.2rem] items-center">
					{state === "sent" ? (
						<Text Tag="span" className="text-[1.2rem] leading-[1.54rem] font-bold">
							SENT
						</Text>
					) : (
						<Text Tag="span" className="text-[2rem] leading-[2.34rem] font-black italic">
							+{rewardPoints}
						</Text>
					)}
				</span>
				<span
					aria-hidden
					className={cn(
						"absolute top-[5.2rem] right-[0.8rem] left-[0.8rem] border-t border-dashed",
						state === "open" ? "border-profile-ink/40" : state === "joined" ? "border-white/40" : "border-profile-sage",
					)}
				/>
				<Text Tag="span" aria-hidden className="mt-auto mb-[0.5rem] text-[1rem] leading-[1.28rem] font-bold uppercase">
					{label[state]}
				</Text>
			</li>
		))}
	</ol>
);

export default InviteTickets;
