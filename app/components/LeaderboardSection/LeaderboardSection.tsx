"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { LeaderboardPeriod } from "@/app/lib/api-types";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const iconBack = asset("/leaderboard/icon-back.svg");
const iconCalendar = asset("/leaderboard/icon-calendar-week.svg");
const iconPlayerYou = asset("/leaderboard/icon-player-you.svg");
const iconPlayer = asset("/leaderboard/icon-player.svg");
const iconTrophy = asset("/leaderboard/icon-trophy.svg");
const headingLeaderboard = asset("/leaderboard/h-leaderboard.png");
const headingTopSpot = asset("/leaderboard/h-top-spot.png");
const headingYourRank = asset("/leaderboard/h-your-rank.png");
const plateCondensation = asset("/leaderboard/plate-condensation.webp");
const prizePendingYou = asset("/leaderboard/prize-pending-you.png");
const prizePending = asset("/leaderboard/prize-pending.png");

export type LeaderboardPrize = { art: StaticImageData; name: string };

export type LeaderboardRow = {
	rank: number;
	name: string;
	/** The player's best single-run score in the period: what the board ranks by. */
	score: number;
	/** Undefined shows the empty "no reward yet" ticket. */
	prize?: LeaderboardPrize;
	isYou?: boolean;
};

export type LeaderboardView = "live" | "winners";

/** A closed period's winners (Figma LB10, LB11): its date line and top places. */
export type LeaderboardGroup = { label: string; rows: LeaderboardRow[] };

type LeaderboardSectionProps = {
	period: LeaderboardPeriod;
	/** Live rankings or past winners, picked from the header dropdown (Figma LB7). */
	view?: LeaderboardView;
	viewHrefs?: Record<LeaderboardView, string>;
	/** Replaces the date line (the winners' day picker). */
	dateLine?: ReactNode;
	/** Past periods' winners, each under its own date line, instead of one board. */
	groups?: LeaderboardGroup[];
	/** After "Your rank": " on 14 Dec" for a past day. */
	yourRankSuffix?: string;
	/** Shown instead of the top spot card when a past board is empty. */
	emptyText?: string;
	tabs: { id: LeaderboardPeriod; label: string; href: string }[];
	/** "Today, 15 Dec", "Week of 14 to 20 Dec", "December 2026". */
	dateLabel: string;
	/** "Ends in 8 hrs". */
	endsIn?: string;
	/** All rows, best first; shown `pageSize` at a time. */
	entries: LeaderboardRow[];
	/** The signed-in player's row; omitted when they are not ranked yet (Figma LB2). */
	you?: LeaderboardRow;
	/** Copy for the empty board: "today’s", "this week’s", "this month’s". */
	boardName: string;
	pageSize?: number;
	/** After a run: show the PLAY AGAIN button linking here. */
	playAgainHref?: string;
	/** Shown under the date line, above the board (the after-run card). */
	banner?: ReactNode;
	className?: string;
};

const ink = "font-aktiv text-sprite-ink";
const pill = "flex h-[4.8rem] w-full items-center justify-center rounded-full font-aktiv text-[1.4rem] leading-[2rem] font-black uppercase";
const headCell = cn(ink, "text-[1.2rem] leading-[1.6rem] font-bold");
const score = new Intl.NumberFormat("en-IN");

const BackButton = () => {
	const router = useRouter();
	const onBack = () => {
		if (window.history.length > 1) router.back();
		else router.push("/");
	};
	return (
		<button
			type="button"
			aria-label="Back"
			onClick={onBack}
			className="flex size-[4rem] shrink-0 items-center justify-center rounded-full bg-white shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]"
		>
			<Image src={iconBack} alt="" className="size-[2rem]" />
		</button>
	);
};

const PrizeArt = ({ prize, you }: { prize?: LeaderboardPrize; you?: boolean }) => {
	const art = prize?.art ?? (you ? prizePendingYou : prizePending);
	return (
		<span className="flex size-[3.6rem] shrink-0 items-center justify-center">
			<Image
				src={art}
				alt={prize ? prize.name : "No reward yet"}
				style={{ width: `${art.width / 30}rem`, height: `${art.height / 30}rem` }}
				className="max-w-none"
			/>
		</span>
	);
};

const Row = ({ row }: { row: LeaderboardRow }) => (
	<div className="flex h-[5.6rem] items-center gap-[0.8rem] rounded-[1.6rem] bg-white px-[1.2rem] shadow-[0_0.2rem_0.8rem_rgba(0,82,33,0.08)]">
		<Text
			Tag="span"
			className={cn(
				ink,
				"flex size-[3.2rem] shrink-0 items-center justify-center rounded-full text-[1.4rem] leading-[2rem] font-bold",
				row.rank <= 3 && "bg-sprite-yellow",
			)}
		>
			#{row.rank}
		</Text>
		<span className="flex size-[3.2rem] shrink-0 items-center justify-center rounded-full bg-sprite-green/12">
			<Image src={iconPlayer} alt="" className="size-[1.6rem]" />
		</span>
		<Text Tag="span" className={cn(ink, "min-w-0 flex-1 truncate text-[1.4rem] leading-[2rem] font-bold")}>
			{row.isYou ? `You, ${row.name}` : row.name}
		</Text>
		<Text Tag="span" className="w-[5.6rem] shrink-0 text-right font-aktiv text-[1.4rem] leading-[2rem] font-bold text-sprite-green tabular-nums">
			{score.format(row.score)}
		</Text>
		<PrizeArt prize={row.prize} />
	</div>
);

const YourRank = ({ row, suffix }: { row: LeaderboardRow; suffix?: string }) => (
	<div className="flex flex-col gap-[1.6rem]">
		<Heading Tag="h2" className="flex h-[2.4rem] items-center gap-[0.6rem]">
			<Image src={headingYourRank} alt="Your rank" className="h-[1.47rem] w-auto" />
			{suffix && (
				<Text Tag="span" className="font-aktiv text-[1.8rem] leading-[2.4rem] font-black text-sprite-ink italic">
					{suffix}
				</Text>
			)}
		</Heading>
		<div className="relative flex h-[6rem] items-center gap-[0.8rem] rounded-[1.6rem] border-2 border-sprite-green bg-sprite-lime/35 px-[1.2rem]">
			<Text Tag="span" className="absolute top-[-0.9rem] left-[-0.2rem] rounded-[0.4rem] bg-sprite-green px-[0.8rem] py-[0.2rem] font-aktiv text-[1rem] leading-[1.2rem] font-bold text-white">
				YOU
			</Text>
			<Text Tag="span" className={cn(ink, "flex w-[3.2rem] shrink-0 items-center justify-center text-[1.2rem] leading-[1.6rem] font-bold")}>
				#{row.rank}
			</Text>
			<span className="flex size-[3.2rem] shrink-0 items-center justify-center rounded-full bg-sprite-green">
				<Image src={iconPlayerYou} alt="" className="size-[1.6rem]" />
			</span>
			<Text Tag="span" className={cn(ink, "min-w-0 flex-1 truncate text-[1.4rem] leading-[2rem] font-bold")}>
				You, {row.name}
			</Text>
			<Text Tag="span" className="w-[5.6rem] shrink-0 text-right font-aktiv text-[1.4rem] leading-[2rem] font-bold text-sprite-green tabular-nums">
				{score.format(row.score)}
			</Text>
			<PrizeArt prize={row.prize} you />
		</div>
	</div>
);

const viewOptions: { id: LeaderboardView; label: string; hint: string }[] = [
	{ id: "live", label: "Live", hint: "Rankings right now" },
	{ id: "winners", label: "Winners", hint: "Past days, weeks, months" },
];

/** The LIVE / WINNERS pill and its menu (Figma LB7). */
const ViewMenu = ({ view, hrefs }: { view: LeaderboardView; hrefs: Record<LeaderboardView, string> }) => {
	const [open, setOpen] = useState(false);
	const box = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!open) return;
		const close = (e: PointerEvent) => {
			if (!box.current?.contains(e.target as Node)) setOpen(false);
		};
		const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
		document.addEventListener("pointerdown", close);
		document.addEventListener("keydown", esc);
		return () => {
			document.removeEventListener("pointerdown", close);
			document.removeEventListener("keydown", esc);
		};
	}, [open]);
	return (
		<div ref={box} className="relative">
			<button
				type="button"
				aria-haspopup="menu"
				aria-expanded={open}
				onClick={() => setOpen((o) => !o)}
				className={cn(ink, "flex h-[3.2rem] items-center gap-[0.4rem] rounded-full bg-white px-[1.2rem] text-[1.2rem] leading-[1.6rem] font-black uppercase")}
			>
				{view === "live" && <span aria-hidden className="size-[0.8rem] rounded-full bg-live-red" />}
				{view}
				<Icon name="chevron-down" className={cn("size-[1.4rem] transition-transform", open && "rotate-180")} />
			</button>
			{open && (
				<div role="menu" className="absolute top-[3.8rem] right-0 z-30 flex w-[17.6rem] flex-col gap-[0.4rem] rounded-[1.6rem] bg-white p-[0.8rem] shadow-[0_0.8rem_2.4rem_rgba(0,82,33,0.18)]">
					{viewOptions.map((o) => (
						<Link
							key={o.id}
							role="menuitem"
							href={hrefs[o.id]}
							replace
							scroll={false}
							onClick={() => setOpen(false)}
							className={cn("flex items-center gap-[0.8rem] rounded-[1.2rem] px-[1.2rem] py-[0.8rem]", o.id === view && "bg-sprite-lime/35")}
						>
							<span className="flex min-w-0 flex-1 flex-col">
								<Text Tag="span" className={cn(ink, "text-[1.4rem] leading-[2rem] font-bold")}>
									{o.label}
								</Text>
								<Text Tag="span" className={cn(ink, "text-[1.1rem] leading-[1.4rem] font-medium opacity-70")}>
									{o.hint}
								</Text>
							</span>
							{o.id === view && <Icon name="check" className="size-[1.6rem] text-sprite-green" />}
						</Link>
					))}
				</div>
			)}
		</div>
	);
};

/** The calendar line: a date label, and the "Ends in" chip while the period is live. */
const DateLine = ({ label, endsIn }: { label: string; endsIn?: string }) => (
	<div className="flex h-[2.4rem] items-center gap-[0.8rem]">
		<Image src={iconCalendar} alt="" className="size-[2rem]" />
		<Text Tag="span" className={cn(ink, "min-w-0 flex-1 truncate text-[1.4rem] leading-[2rem] font-bold")}>
			{label}
		</Text>
		{endsIn && (
			<Text Tag="span" className={cn(ink, "rounded-full bg-sprite-yellow px-[1rem] py-[0.4rem] text-[1.2rem] leading-[1.6rem] font-bold whitespace-nowrap")}>
				{endsIn}
			</Text>
		)}
	</div>
);

const EmptyNote = ({ text }: { text: string }) => (
	<Text className={cn(ink, "rounded-[1.6rem] bg-white p-[2rem] text-center text-[1.4rem] leading-[2rem] font-medium")}>{text}</Text>
);

/** Nobody on the board yet (Figma LB1): the top spot card on its yellow and condensation plates. */
const TopSpotCard = ({ boardName }: { boardName: string }) => (
	<div className="relative">
		<span aria-hidden className="absolute inset-0 translate-x-[0.6rem] translate-y-[1rem] rotate-[2deg] rounded-[2rem] bg-sprite-yellow" />
		<Image
			src={plateCondensation}
			alt=""
			sizes="36rem"
			className="absolute inset-0 size-full translate-x-[-0.4rem] translate-y-[0.8rem] rotate-[-1.5deg] rounded-[2rem] object-cover"
		/>
		<div className="relative flex flex-col items-center gap-[1.6rem] rounded-[2.8rem] bg-white p-[2.4rem] text-center">
			<span className="flex size-[6.4rem] items-center justify-center rounded-full bg-sprite-yellow">
				<Image src={iconTrophy} alt="" className="size-[2.8rem]" />
			</span>
			<Heading Tag="h2" className="flex h-[7.2rem] items-center">
				<Image src={headingTopSpot} alt="The top spot is up for grabs!" className="h-[6rem] w-auto" />
			</Heading>
			<Text className={cn(ink, "text-[1.6rem] leading-[2.4rem] font-medium")}>
				No one is on {boardName} board yet. Scan the label on your Sprite® bottle, enter the code and take #1.
			</Text>
			<Link href="/fresh-tap" className={cn(pill, "h-[5.2rem] bg-sprite-green text-[1.6rem] text-white")}>
				Play
			</Link>
		</div>
	</div>
);

/** Leaderboard, live (Figma 04b Leaderboard flow: LB0-LB3, LB5, LB6): back, the LIVE pill, the period tabs and the date
 * line, the ranked rows with their prizes, and your rank. */
const LeaderboardSection = ({
	period,
	view = "live",
	viewHrefs,
	dateLine,
	groups,
	yourRankSuffix,
	emptyText,
	tabs,
	dateLabel,
	endsIn,
	entries,
	you,
	boardName,
	pageSize = 5,
	playAgainHref,
	banner,
	className,
}: LeaderboardSectionProps) => {
	const [visible, setVisible] = useState(pageSize);
	const more = visible < entries.length;

	return (
		<section className={cn("flex flex-col gap-[1.6rem]", className)}>
			<div className="flex h-[4rem] items-center gap-[1.2rem]">
				<BackButton />
				<Heading Tag="h1" className="flex min-w-0 flex-1 items-center">
					<Image src={headingLeaderboard} alt="Leaderboard" priority className="h-[2.37rem] w-auto" />
				</Heading>
				{viewHrefs ? (
					<ViewMenu view={view} hrefs={viewHrefs} />
				) : (
					<Text Tag="span" className={cn(ink, "flex h-[3.2rem] items-center gap-[0.4rem] rounded-full bg-white px-[1.2rem] text-[1.2rem] leading-[1.6rem] font-black")}>
						<span aria-hidden className="size-[0.8rem] rounded-full bg-live-red" />
						LIVE
					</Text>
				)}
			</div>

			<nav aria-label="Period" className="flex h-[4.8rem] gap-[0.4rem] rounded-full bg-white p-[0.4rem]">
				{tabs.map((tab) => (
					<Link
						key={tab.id}
						href={tab.href}
						replace
						scroll={false}
						aria-current={tab.id === period ? "page" : undefined}
						className={cn(
							"flex flex-1 items-center justify-center rounded-full font-aktiv text-[1.4rem] leading-[2rem] uppercase",
							tab.id === period ? "bg-sprite-green font-black text-white" : "font-bold text-sprite-ink",
						)}
					>
						{tab.label}
					</Link>
				))}
			</nav>

			{dateLine ?? (groups ? null : <DateLine label={dateLabel} endsIn={endsIn} />)}

			{banner}

			{groups ? (
				groups.length === 0 ? (
					<EmptyNote text={emptyText ?? "No winners yet. Check back when the first period closes."} />
				) : (
					groups.map((g) => (
						<div key={g.label} className="flex flex-col gap-[0.8rem]">
							<DateLine label={g.label} />
							{g.rows.map((row) => (
								<Row key={row.rank} row={row} />
							))}
						</div>
					))
				)
			) : entries.length === 0 ? (
				emptyText ? (
					<EmptyNote text={emptyText} />
				) : (
					<TopSpotCard boardName={boardName} />
				)
			) : (
				<div className="flex flex-col gap-[0.8rem]">
					<div className="flex h-[4rem] items-center gap-[0.8rem] rounded-[1.6rem] bg-sprite-yellow px-[1.2rem]">
						<Text Tag="span" className={cn(headCell, "w-[3.2rem] shrink-0")}>
							Rank
						</Text>
						<Text Tag="span" className={cn(headCell, "min-w-0 flex-1")}>
							Player
						</Text>
						<Text Tag="span" className={cn(headCell, "w-[7.6rem] shrink-0 text-right")}>
							Best score
						</Text>
						<Text Tag="span" className={cn(headCell, "w-[3.6rem] shrink-0 text-center")}>
							Prize
						</Text>
					</div>
					{entries.slice(0, visible).map((row) => (
						<Row key={row.rank} row={row} />
					))}
				</div>
			)}

			{(more || playAgainHref) && (
				<div className="flex flex-col gap-[1.2rem]">
					{more && (
						<button type="button" onClick={() => setVisible((v) => v + pageSize)} className={cn(pill, "bg-white text-sprite-ink")}>
							Show more
						</button>
					)}
					{playAgainHref && (
						<Link href={playAgainHref} className={cn(pill, "bg-sprite-green text-white")}>
							Play again
						</Link>
					)}
				</div>
			)}

			{you && <YourRank row={you} suffix={yourRankSuffix} />}
		</section>
	);
};

export default LeaderboardSection;
