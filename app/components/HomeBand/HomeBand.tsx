import { Fragment } from "react";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

type HomeBandProps = {
	words: string[];
	/** Which way the words travel. */
	direction?: "left" | "right";
	/** Seconds for one loop. */
	seconds?: number;
	className?: string;
};

/** Yellow band (Figma "band yellow (moves right, 15s)", 01 Homepage 3468:7268): words with green dots, scrolling sideways forever.
 * Place and tilt it with `className`. The track holds the words twice and moves by half its width. */
const HomeBand = ({ words, direction = "right", seconds = 15, className }: HomeBandProps) => {
	const run = (copy: number) => (
		<div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-[1.3rem] pr-[1.3rem]">
			{words.map((word, i) => (
				<Fragment key={i}>
					<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2.05rem] font-bold whitespace-nowrap text-sprite-ink uppercase">
						{word}
					</Text>
					<span className="size-[0.62rem] shrink-0 rounded-full bg-sprite-green" />
				</Fragment>
			))}
		</div>
	);
	return (
		<div className={cn("flex h-[3.6rem] items-center overflow-hidden bg-sprite-yellow", className)}>
			<div
				className="flex w-max animate-ticker"
				style={{ animationDuration: `${seconds}s`, animationDirection: direction === "right" ? "reverse" : "normal" }}
			>
				{run(0)}
				{run(1)}
			</div>
		</div>
	);
};

export default HomeBand;
