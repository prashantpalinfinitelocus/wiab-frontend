import GameBackdrop from "@/app/components/GameBackdrop/GameBackdrop";

/** Full-screen game shell: the ice backdrop, no bottom nav (Figma Game_ClearHaiFreshHai). `mobile-frame`: no desktop design, so desktop keeps the phone column. */
export default function GameLayout({ children }: LayoutProps<"/">) {
	return (
		<div className="mobile-frame relative flex min-h-0 flex-1 flex-col overflow-hidden select-none">
			<GameBackdrop />
			<div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
		</div>
	);
}
