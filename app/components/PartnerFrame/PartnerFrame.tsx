import { cn } from "@/app/lib/utils";

type PartnerFrameProps = {
	/** Where the frame starts: a /go/<partner> route, so the partner opens already signed in as this player. */
	src: string;
	title: string;
	className?: string;
};

/**
 * A partner site running inside this one: the address bar stays on our site and the partner's own pages, logins and
 * navigation all happen inside the frame. The partner must list our origin in its `frame-ancestors`.
 *
 * `allow` hands the frame the browser features the partner uses (scanning, voice jokes, copy and share); they still
 * need a secure (https) page. The sandbox is left off: a partner's sign-in, popups and storage would break under it.
 */
const PartnerFrame = ({ src, title, className }: PartnerFrameProps) => (
	<iframe
		src={src}
		title={title}
		allow="camera; microphone; clipboard-read; clipboard-write; web-share; autoplay; fullscreen; encrypted-media"
		referrerPolicy="no-referrer"
		className={cn("block min-h-0 w-full flex-1 border-0 bg-white", className)}
	/>
);

export default PartnerFrame;
