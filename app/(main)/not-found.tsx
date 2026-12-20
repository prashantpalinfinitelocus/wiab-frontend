import HomePage from "@/app/(main)/HomePage";
import StatusDialog, { StatusAction } from "@/app/components/StatusDialog/StatusDialog";

/** Page not found (Figma 2484:46731): over the still home screen. */
export default function NotFound() {
	return (
		<>
			<HomePage reveal={false} />
			<StatusDialog status="notFound">
				<StatusAction href="/">Go to home</StatusAction>
			</StatusDialog>
		</>
	);
}
