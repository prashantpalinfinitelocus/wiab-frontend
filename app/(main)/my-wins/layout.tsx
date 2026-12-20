import FrostPage from "@/app/components/FrostPage/FrostPage";
import MyWinsTabBar from "@/app/components/MyWinsTabBar/MyWinsTabBar";

/** My wins tab: the My wins / Profile toggle sits on the green band under the header on both. */
export default function MyWinsLayout({ children }: LayoutProps<"/my-wins">) {
	return (
		<FrostPage
			bandClassName="h-[13rem] lg:h-[25rem]"
			band={<MyWinsTabBar className="absolute top-[7rem] left-[2rem] z-10 lg:top-[16.4rem] lg:left-[max(12rem,calc(50%-52rem))]" />}
			className="pt-[15.4rem] lg:pt-[29rem]"
		>
			{children}
		</FrostPage>
	);
}
