"use client";

import { useState } from "react";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

/** UPLOAD YOURS on the fan wall. There is no upload flow yet, so a tap says so in place of the button's hint. */
const SpaceUpload = ({ className }: { className?: string }) => {
	const [asked, setAsked] = useState(false);
	return (
		<div className={cn("relative flex w-full flex-col items-center gap-[0.8rem]", className)}>
			<button
				type="button"
				onClick={() => setAsked(true)}
				className="flex h-[4.4rem] w-full items-center justify-center rounded-full bg-green-tab font-aktiv text-[1.2rem] leading-[1.56rem] font-bold text-white shadow-[0_0.4rem_1.2rem_rgba(10,122,61,0.25),inset_0_0.1rem_0_rgba(255,255,255,0.25)]"
			>
				UPLOAD YOURS
			</button>
			<div aria-live="polite">
				{asked && (
					<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-green-ink">
						Uploads open soon. Keep posting with #SpriteWIAB.
					</Text>
				)}
			</div>
		</div>
	);
};

export default SpaceUpload;
