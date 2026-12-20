import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import FrostPage from "@/app/components/FrostPage/FrostPage";
import LeaderboardRunCard from "@/app/components/LeaderboardRunCard/LeaderboardRunCard";
import LeaderboardSection, { type LeaderboardRow } from "@/app/components/LeaderboardSection/LeaderboardSection";
import RewardForfeitedNotice from "@/app/components/RewardForfeitedNotice/RewardForfeitedNotice";
import WinnersDayPicker from "@/app/components/WinnersDayPicker/WinnersDayPicker";
import type { LeaderboardEntry, LeaderboardPeriod } from "@/app/lib/api-types";
import { getAwards, getLeaderboard, getMe, getWinners } from "@/app/lib/server/queries";

import { CAMPAIGN_START, boardHref, closedPeriodLabel, dayStart, istDay, parsePeriod, parseView, periodInfo, periods } from "./period";
import { prizeFor } from "./prizes";

export const metadata: Metadata = { title: "Leaderboard | Sprite" };

const boardNames: Record<LeaderboardPeriod, string> = { daily: "today’s", weekly: "this week’s", monthly: "this month’s" };
const DAY_MS = 86_400_000;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Leaderboard (Figma 04 Leaderboard). Live (LB0-LB6): the best Fresh Tap scores for today, this week
 * (`?period=weekly`) or this month (`?period=monthly`), on IST days; `?run=<score>` adds the after-the-run card.
 * Winners (`?view=winners`, LB7-LB11): a past day picked on the calendar (`&on=YYYY-MM-DD`, yesterday by default), or
 * the top three of every closed week or month. A forfeited prize pops up once (LB15, LB16).
 * Signed-in players only: anyone else goes to login and comes back here.
 */
export default function LeaderboardPage({ searchParams }: PageProps<"/leaderboard">) {
	return (
		<FrostPage bandClassName="h-[9.2rem]" className="gap-[1.6rem] pt-[11.6rem]">
			<Suspense>
				<Leaderboard searchParams={searchParams} />
			</Suspense>
		</FrostPage>
	);
}

async function Leaderboard({ searchParams }: Pick<PageProps<"/leaderboard">, "searchParams">) {
	const { run, period: periodParam, view: viewParam, on: onParam } = await searchParams;
	const period = parsePeriod(periodParam);
	const view = parseView(viewParam);
	const now = new Date();
	const today = istDay(now);
	const yesterday = istDay(new Date(dayStart(today).getTime() - DAY_MS));
	const winnersDay = typeof onParam === "string" && DAY.test(onParam) && onParam >= CAMPAIGN_START && onParam <= yesterday ? onParam : yesterday;
	const noPastDays = yesterday < CAMPAIGN_START;

	const me = await getMe();
	if (!me) redirect(`/login?next=${encodeURIComponent(boardHref(view, period, view === "winners" ? winnersDay : undefined))}`);

	const row =
		(p: LeaderboardPeriod) =>
		(e: LeaderboardEntry): LeaderboardRow => ({ rank: e.rank, name: e.name, score: e.score, prize: prizeFor(p, e.rank), isYou: e.is_you });
	const common = {
		key: `${view}-${period}`,
		period,
		view,
		viewHrefs: { live: boardHref("live", period), winners: boardHref("winners", period) },
		tabs: periods.map((p) => ({ ...p, href: boardHref(view, p.id) })),
		boardName: boardNames[period],
	};
	const awards = await getAwards().catch(() => null);
	const notice = <RewardForfeitedNotice awards={awards?.awards ?? []} />;

	if (view === "winners" && period === "daily") {
		const board = noPastDays ? undefined : await getLeaderboard("daily", winnersDay);
		const label = closedPeriodLabel("daily", winnersDay, winnersDay);
		return (
			<>
				<LeaderboardSection
					{...common}
					dateLabel={label}
					dateLine={noPastDays ? undefined : <WinnersDayPicker on={winnersDay} min={CAMPAIGN_START} max={yesterday} base={`${boardHref("winners", "daily")}&on=`} />}
					entries={board?.entries.map(row("daily")) ?? []}
					you={board?.you && row("daily")(board.you)}
					yourRankSuffix={`on ${label}`}
					emptyText={noPastDays ? "The first day’s winners show here tomorrow." : "Nobody played that day."}
				/>
				{notice}
			</>
		);
	}

	if (view === "winners") {
		const winners = await getWinners(period);
		return (
			<>
				<LeaderboardSection
					{...common}
					dateLabel=""
					entries={[]}
					groups={winners.boards.map((b) => ({ label: closedPeriodLabel(period, b.from, b.to), rows: b.entries.map(row(period)) }))}
					emptyText={`No winners yet. The first ${period === "weekly" ? "week" : "month"}’s winners show here once it closes.`}
				/>
				{notice}
			</>
		);
	}

	const board = await getLeaderboard(period);
	const runScore = Number(run);
	const afterRun = typeof run === "string" && run !== "" && Number.isFinite(runScore) && runScore >= 0;
	// Request-time clock: the page is dynamic (it reads the session cookie), so "Ends in" is fresh on every visit.
	const { label, endsIn } = periodInfo(period, now, board.ends_at);
	return (
		<>
			<LeaderboardSection
				{...common}
				dateLabel={label}
				endsIn={endsIn}
				entries={board.entries.map(row(period))}
				you={board.you && row(period)(board.you)}
				playAgainHref={afterRun ? "/fresh-tap" : undefined}
				banner={afterRun && board.you ? <LeaderboardRunCard period={period} rank={board.you.rank} runScore={runScore} /> : undefined}
			/>
			{notice}
		</>
	);
}
