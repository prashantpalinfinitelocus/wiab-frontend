"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const iconCalendar = asset("/leaderboard/icon-calendar-week.svg");

type WinnersDayPickerProps = {
	/** The day shown, YYYY-MM-DD (IST). */
	on: string;
	/** The first and last days that can be picked: the campaign start and yesterday. */
	min: string;
	max: string;
	/** Link for a day: `${base}${day}`. */
	base: string;
	className?: string;
};

const ink = "font-aktiv text-sprite-ink";
const weekdays = ["M", "T", "W", "T", "F", "S", "S"];

/** Calendar days as UTC dates, so no time zone shifts them. */
const parse = (day: string) => new Date(`${day}T00:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (day: string, n: number) => iso(new Date(parse(day).getTime() + n * 86_400_000));
const dayMonth = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", day: "numeric", month: "short" });
const weekdayDay = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
const monthYear = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", month: "long", year: "numeric" });

/** "Yesterday, 14 Dec" or "Sat, 12 Dec". */
export const winnersDayLabel = (day: string, yesterday: string) =>
	day === yesterday ? `Yesterday, ${dayMonth.format(parse(day))}` : weekdayDay.format(parse(day));

/** The winners' day line (Figma LB8): previous and next day arrows around the day, which opens a month calendar (LB9).
 * Only campaign days up to yesterday can be picked; the rest are greyed out. */
const WinnersDayPicker = ({ on, min, max, base, className }: WinnersDayPickerProps) => {
	const [open, setOpen] = useState(false);
	const [month, setMonth] = useState(() => on.slice(0, 7));
	const prev = on > min ? addDays(on, -1) : undefined;
	const next = on < max ? addDays(on, 1) : undefined;

	const first = parse(`${month}-01`);
	const lead = (first.getUTCDay() + 6) % 7; // Monday first
	const daysIn = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
	const cells = [...Array(lead).fill(null), ...Array.from({ length: daysIn }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
	const shiftMonth = (n: number) => setMonth(iso(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + n, 1))).slice(0, 7));

	const arrow = (day: string | undefined, dir: "left" | "right", label: string) =>
		day ? (
			<Link href={`${base}${day}`} replace scroll={false} aria-label={label} className="flex size-[3.2rem] items-center justify-center rounded-full bg-white">
				<Icon name="chevron-down" className={cn("size-[1.6rem] text-sprite-ink", dir === "left" ? "rotate-90" : "-rotate-90")} />
			</Link>
		) : (
			<span aria-hidden className="flex size-[3.2rem] items-center justify-center rounded-full bg-white/50">
				<Icon name="chevron-down" className={cn("size-[1.6rem] text-sprite-ink/30", dir === "left" ? "rotate-90" : "-rotate-90")} />
			</span>
		);

	return (
		<div className={cn("flex flex-col gap-[1.2rem]", className)}>
			<div className="flex items-center gap-[0.8rem]">
				{arrow(prev, "left", "Previous day")}
				<button
					type="button"
					aria-expanded={open}
					onClick={() => {
						setMonth(on.slice(0, 7));
						setOpen((o) => !o);
					}}
					className="flex h-[3.2rem] min-w-0 flex-1 items-center justify-center gap-[0.8rem] rounded-full bg-white"
				>
					<Image src={iconCalendar} alt="" className="size-[1.8rem]" />
					<Text Tag="span" className={cn(ink, "truncate text-[1.4rem] leading-[2rem] font-bold")}>
						{winnersDayLabel(on, max)}
					</Text>
					<Icon name="chevron-down" className={cn("size-[1.4rem] text-sprite-ink transition-transform", open && "rotate-180")} />
				</button>
				{arrow(next, "right", "Next day")}
			</div>

			{open && (
				<div className="flex flex-col gap-[1.2rem] rounded-[2rem] bg-white p-[1.6rem] shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]">
					<div className="flex items-center justify-between">
						<button type="button" aria-label="Previous month" disabled={`${month}-01` <= min} onClick={() => shiftMonth(-1)} className="flex size-[3.2rem] items-center justify-center rounded-full bg-sprite-green/10 disabled:opacity-30">
							<Icon name="chevron-down" className="size-[1.6rem] rotate-90 text-sprite-ink" />
						</button>
						<Text Tag="span" className={cn(ink, "text-[1.6rem] leading-[2.4rem] font-bold")}>
							{monthYear.format(first)}
						</Text>
						<button type="button" aria-label="Next month" disabled={`${month}-${daysIn}` >= max} onClick={() => shiftMonth(1)} className="flex size-[3.2rem] items-center justify-center rounded-full bg-sprite-green/10 disabled:opacity-30">
							<Icon name="chevron-down" className="size-[1.6rem] -rotate-90 text-sprite-ink" />
						</button>
					</div>
					<div className="grid grid-cols-7 gap-y-[0.4rem] text-center">
						{weekdays.map((w, i) => (
							<Text key={i} Tag="span" className={cn(ink, "text-[1.1rem] leading-[2.4rem] font-bold opacity-60")}>
								{w}
							</Text>
						))}
						{cells.map((day, i) => {
							if (!day) return <span key={`lead-${i}`} />;
							const n = Number(day.slice(8));
							const enabled = day >= min && day <= max;
							const cell = cn(
								"mx-auto flex size-[3.4rem] items-center justify-center rounded-full font-aktiv text-[1.3rem] leading-none font-bold",
								day === on ? "bg-sprite-green text-white" : enabled ? "text-sprite-ink" : "text-sprite-ink/25",
							);
							return enabled ? (
								<Link key={day} href={`${base}${day}`} replace scroll={false} onClick={() => setOpen(false)} aria-label={day} aria-current={day === on ? "date" : undefined} className={cell}>
									{n}
								</Link>
							) : (
								<span key={day} className={cell}>
									{n}
								</span>
							);
						})}
					</div>
					<div className="flex items-center gap-[1.6rem] border-t border-sprite-green/10 pt-[1rem]">
						<span className="flex items-center gap-[0.6rem]">
							<span aria-hidden className="size-[0.8rem] rounded-full bg-sprite-green" />
							<Text Tag="span" className={cn(ink, "text-[1.1rem] font-medium")}>
								Selected
							</Text>
						</span>
						<span className="flex items-center gap-[0.6rem]">
							<span aria-hidden className="size-[0.8rem] rounded-full bg-sprite-ink/25" />
							<Text Tag="span" className={cn(ink, "text-[1.1rem] font-medium")}>
								Not available yet
							</Text>
						</span>
					</div>
				</div>
			)}
		</div>
	);
};

export default WinnersDayPicker;
