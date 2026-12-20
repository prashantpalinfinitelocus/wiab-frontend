"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

import { cn } from "@/app/lib/utils";

export type MediaVideoItem = {
	id: string;
	title: string;
	poster: StaticImageData;
	/** Video file URL. Until there is one, only the poster and play button show. */
	src?: string;
};

type MediaVideoProps = {
	video: MediaVideoItem;
	playIcon: StaticImageData;
	/** Size/position of the play button. */
	playClassName: string;
	/** Hides the play button (e.g. on the dimmed side cards of a carousel). */
	inactive?: boolean;
	sizes: string;
	className?: string;
};

/** Poster with a play button; plays the video in place once it has a `src`. */
const MediaVideo = ({ video, playIcon, playClassName, inactive, sizes, className }: MediaVideoProps) => {
	const [playing, setPlaying] = useState(false);

	if (playing && video.src && !inactive) {
		return (
			<video
				src={video.src}
				poster={video.poster.src}
				controls
				autoPlay
				playsInline
				className={cn("size-full bg-black object-cover", className)}
			/>
		);
	}

	return (
		<div className={cn("relative size-full", className)}>
			<Image src={video.poster} alt="" fill sizes={sizes} className="pointer-events-none object-cover" />
			{!inactive && (
				<button
					type="button"
					aria-label={video.src ? `Play ${video.title}` : `${video.title} (video coming soon)`}
					disabled={!video.src}
					onClick={() => setPlaying(true)}
					className={cn("absolute", playClassName)}
				>
					<Image src={playIcon} alt="" className="size-full" />
				</button>
			)}
		</div>
	);
};

export default MediaVideo;
