"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const dailyTasksTitle = asset("/home3/t-daily-tasks.webp");

export type DailyTask = { id: string; title: string; body: string; cta: string; href: string };

type HomeTasksProps = {
	tasks: DailyTask[];
	className?: string;
};

const ink = "font-aktiv text-sprite-ink";

/** Daily tasks (Figma D1b 3676:8063, tab 3676:8076): a white card per task, one in view, swiped sideways, under a
 * Daily tasks tab with the count still to do. Cards snap to the tab's left edge (2.4rem), so tab and card are flush
 * whichever card is showing; every card's top-left corner is square where the tab joins it.
 * Desktop (Figma Web · D1 4229:34358): the tasks stack as rows of one card, nothing to swipe. */
const HomeTasks = ({ tasks, className }: HomeTasksProps) => {
	const [current, setCurrent] = useState(0);

	return (
		<section aria-labelledby="daily-tasks" className={cn("relative", className)}>
			<div className="ml-[2.4rem] flex h-[3.6rem] w-fit lg:ml-0 items-center gap-[0.8rem] rounded-t-[1.6rem] bg-white px-[1.6rem] pt-[0.2rem]">
				<Heading Tag="h2" id="daily-tasks">
					<Image src={dailyTasksTitle} alt="Daily tasks" className="h-[1.87rem] w-auto" />
				</Heading>
				<Text Tag="span" className={cn(ink, "rounded-full bg-sprite-yellow px-[0.8rem] py-[0.2rem] text-[1.2rem] leading-[1.6rem] font-bold")}>
					{tasks.length} to do
				</Text>
			</div>
			<ul
				className="-mt-[0.1rem] flex snap-x snap-mandatory scroll-px-[2.4rem] gap-[4.8rem] overflow-x-auto px-[2.4rem] pb-[3.2rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:gap-0 lg:overflow-visible lg:rounded-[2.4rem] lg:rounded-tl-none lg:bg-white lg:px-[1.6rem] lg:pb-0 lg:shadow-[0_0.8rem_2.4rem_rgba(0,20,89,0.3)]"
				onScroll={(event) => {
					const el = event.currentTarget;
					setCurrent(Math.round(el.scrollLeft / (el.scrollWidth / tasks.length)));
				}}
			>
				{tasks.map((task) => (
					<li
						key={task.id}
						className={cn(
							"flex h-[8.4rem] w-[34.5rem] shrink-0 snap-start items-start gap-[1.2rem] rounded-[2.4rem] rounded-tl-none border border-white/32 bg-white px-[1.7rem] pt-[1.3rem] shadow-[0_0.8rem_2.4rem_rgba(0,20,89,0.3)]",
							"lg:h-auto lg:w-full lg:items-center lg:rounded-none lg:border-0 lg:border-b lg:border-sprite-ink/10 lg:px-0 lg:py-[1.6rem] lg:shadow-none lg:last:border-b-0",
						)}
					>
						<div className="flex min-w-0 flex-1 flex-col gap-[0.4rem]">
							<Heading Tag="h3" className={cn(ink, "text-[1.6rem] leading-[2rem] font-bold")}>
								{task.title}
							</Heading>
							<Text className={cn(ink, "text-[1.2rem] leading-[1.6rem] font-medium text-sprite-ink/80")}>{task.body}</Text>
						</div>
						<Link
							href={task.href}
							className="flex h-[4rem] shrink-0 items-center rounded-full bg-sprite-green px-[1.6rem] font-aktiv text-[1.6rem] leading-[2rem] font-black text-white uppercase"
						>
							{task.cta}
							<span className="sr-only">: {task.title}</span>
						</Link>
					</li>
				))}
			</ul>
			{/* Dots sit in the card's lower edge (Figma "carousel dots"). */}
			<div aria-hidden className={cn("pointer-events-none absolute top-[10rem] left-1/2 flex -translate-x-1/2 gap-[0.6rem] lg:hidden", tasks.length < 2 && "hidden")}>
				{tasks.map((task, i) => (
					<span key={task.id} className={cn("h-[0.6rem] rounded-full bg-sprite-yellow transition-all", i === current ? "w-[2rem]" : "w-[0.6rem]")} />
				))}
			</div>
		</section>
	);
};

export default HomeTasks;
