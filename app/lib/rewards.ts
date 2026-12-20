import type { StaticImageData } from "next/image";
import { asset } from "@/app/lib/assets";

const prizeMeet = asset("/leaderboard/prize-meet.png");
const prizePass = asset("/leaderboard/prize-pass.png");


/** Prize art by the API's reward kind (domain.Rewards); unknown kinds fall back to the pass. */
const art: Record<string, StaticImageData> = { lolla_pass: prizePass, meet_greet: prizeMeet };

export const rewardArt = (kind: string): StaticImageData => art[kind] ?? prizePass;
