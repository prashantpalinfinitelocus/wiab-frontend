"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, useState, type PointerEvent } from "react";

import { savePreferencesAction } from "@/app/actions/profile";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const check = asset("/profile2/ic-check.svg");
const pencil = asset("/profile2/ic-pencil.svg");

/** A yes/no vibe card. id and the answers are what the API stores (wiab-be domain.PreferenceQuestions). */
export type PreferenceQuestion = { id: string; question: string; photo: StaticImageData };

export type VibeAnswer = "yes" | "no";

type ProfilePreferencesProps = {
	questions: PreferenceQuestion[];
	/** Answers already saved. */
	initialAnswers?: Record<string, string>;
	/** Every question answered (the accordion subtitle changes). */
	onCompleteChange?: (complete: boolean) => void;
	className?: string;
};

/** Pointer travel (rem → px at the 390 frame) that counts as a swipe. */
const SWIPE_PX = 80;
const FLY_MS = 220;

const isAnswer = (v: string | undefined): v is VibeAnswer => v === "yes" || v === "no";

const answeredAll = (questions: PreferenceQuestion[], answers: Record<string, string>) => questions.every((q) => isAnswer(answers[q.id]));

/** Your vibe (Figma 3805:30339 to 3805:31945, captured 3805:32748): one photo card at a time, YES / NO or swipe right
 * for yes and left for no, then the answers with a pencil to change one. Each answer is saved as it is given. */
const ProfilePreferences = ({ questions, initialAnswers, onCompleteChange, className }: ProfilePreferencesProps) => {
	const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers ?? {});
	const firstOpen = questions.findIndex((q) => !isAnswer(answers[q.id]));
	// null: the captured summary.
	const [step, setStep] = useState<number | null>(firstOpen < 0 ? null : firstOpen);
	// Editing one answer from the summary returns to it.
	const [editing, setEditing] = useState(false);
	const [error, setError] = useState("");
	const [pending, setPending] = useState(false);

	const answer = async (value: VibeAnswer) => {
		if (step === null || pending) return;
		const q = questions[step];
		setPending(true);
		setError("");
		const res = await savePreferencesAction({ [q.id]: value });
		setPending(false);
		if (!res.ok) {
			setError(res.message);
			return false;
		}
		const next = { ...answers, [q.id]: value };
		setAnswers(next);
		const complete = answeredAll(questions, next);
		onCompleteChange?.(complete);
		const following = questions.findIndex((x, i) => i > step && !isAnswer(next[x.id]));
		if (editing || following < 0) {
			setEditing(false);
			setStep(complete ? null : questions.findIndex((x) => !isAnswer(next[x.id])));
		} else setStep(following);
		return true;
	};

	if (step === null) {
		return (
			<div className={cn("flex flex-col gap-[1.6rem]", className)}>
				{questions.map((q, i) => (
					<div key={q.id} className="flex flex-col gap-[0.8rem]">
						<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium text-profile-ink">{q.question}</Text>
						<div className="flex h-[4rem] items-center gap-[0.8rem] rounded-[1.2rem] bg-profile-green/12 px-[1.2rem]">
							<Image src={check} alt="" className="size-[2rem]" />
							<Text Tag="span" className="flex-1 font-aktiv text-[1.4rem] leading-[2rem] font-bold text-profile-ink">
								{answers[q.id] === "yes" ? "Yes" : "No"}
							</Text>
							<button
								type="button"
								aria-label={`Change your answer to: ${q.question}`}
								onClick={() => {
									setEditing(true);
									setStep(i);
								}}
								className="-m-[0.6rem] p-[0.6rem]"
							>
								<Image src={pencil} alt="" className="size-[2rem]" />
							</button>
						</div>
					</div>
				))}
				<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-profile-ink">
					Your drops now match your answers. Tap the pencil to change one.
				</Text>
			</div>
		);
	}

	return (
		<VibeCard
			key={questions[step].id}
			className={className}
			question={questions[step]}
			index={step}
			total={questions.length}
			pending={pending}
			error={error}
			onAnswer={answer}
		/>
	);
};

type VibeCardProps = {
	className?: string;
	question: PreferenceQuestion;
	index: number;
	total: number;
	pending: boolean;
	error: string;
	/** Resolves false when the save failed (the card comes back). */
	onAnswer: (value: VibeAnswer) => Promise<boolean | undefined>;
};

const answerButton =
	"flex h-[5.6rem] min-w-0 flex-1 items-center justify-center rounded-full font-aktiv text-[1.6rem] leading-[1.88rem] font-black text-profile-ink uppercase shadow-[0_0.6rem_1.6rem_rgba(0,64,26,0.2)] disabled:opacity-60";

const VibeCard = ({ className, question, index, total, pending, error, onAnswer }: VibeCardProps) => {
	const [dx, setDx] = useState(0);
	const [dragging, setDragging] = useState(false);
	const start = useRef<{ x: number; id: number } | null>(null);
	const busy = useRef(false);

	const decide = async (value: VibeAnswer) => {
		if (busy.current) return;
		busy.current = true;
		// Fly out, then save; a failed save brings the card back.
		setDx(value === "yes" ? 480 : -480);
		await new Promise((r) => setTimeout(r, FLY_MS));
		const ok = await onAnswer(value);
		busy.current = false;
		if (!ok) setDx(0);
	};

	const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
		if (pending || busy.current) return;
		start.current = { x: e.clientX, id: e.pointerId };
		e.currentTarget.setPointerCapture(e.pointerId);
		setDragging(true);
	};
	const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
		if (start.current?.id === e.pointerId) setDx(e.clientX - start.current.x);
	};
	const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
		if (start.current?.id !== e.pointerId) return;
		start.current = null;
		setDragging(false);
		if (dx > SWIPE_PX) void decide("yes");
		else if (dx < -SWIPE_PX) void decide("no");
		else setDx(0);
	};

	const lean = dx > 24 ? "yes" : dx < -24 ? "no" : null;

	return (
		<div className={cn("flex flex-col gap-[1.6rem]", className)}>
			<div className="flex items-center gap-[0.8rem]">
				<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold whitespace-nowrap text-profile-ink">
					{index + 1} of {total}
				</Text>
				<div className="flex flex-1 gap-[0.6rem]" aria-hidden>
					{Array.from({ length: total }, (_, i) => (
						<span key={i} className={cn("h-[0.4rem] flex-1 rounded-full", i <= index ? "bg-profile-green" : "bg-profile-ink/12")} />
					))}
				</div>
			</div>

			<div className="relative h-[21.2rem]">
				<span aria-hidden className="absolute top-[2.2rem] left-[0.4rem] h-[20.3rem] w-[29.1rem] rotate-[3deg] rounded-[2.4rem] bg-profile-yellow" />
				<div
					onPointerDown={onPointerDown}
					onPointerMove={onPointerMove}
					onPointerUp={onPointerEnd}
					onPointerCancel={onPointerEnd}
					style={{ transform: `translateX(${dx}px) rotate(${dx / 20}deg)` }}
					className={cn(
						"absolute top-[0.8rem] left-[1.2rem] h-[18.8rem] w-[28.6rem] cursor-grab touch-pan-y overflow-hidden rounded-[2.4rem] shadow-[0_1rem_2.1rem_rgba(0,64,26,0.3)] select-none active:cursor-grabbing",
						!dragging && "transition-transform duration-200 ease-out motion-reduce:transition-none",
					)}
				>
					<Image src={question.photo} alt="" draggable={false} sizes="28.6rem" className="pointer-events-none absolute inset-0 size-full object-cover" />
					<span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,82,33,0)_0%,rgba(0,82,33,0)_35%,rgba(0,64,26,0.85)_100%)]" />
					<Text className="absolute right-[2rem] bottom-[2rem] left-[2rem] font-aktiv text-[2.4rem] leading-[2.8rem] font-black text-white italic">
						{question.question}
					</Text>
					{lean && (
						<Text
							Tag="span"
							aria-hidden
							className={cn(
								"absolute top-[1.6rem] rounded-full px-[1.2rem] py-[0.4rem] font-aktiv text-[1.4rem] leading-[1.8rem] font-black uppercase",
								lean === "yes" ? "left-[1.6rem] bg-profile-yellow text-profile-ink" : "right-[1.6rem] border-2 border-profile-ink bg-white text-profile-ink",
							)}
						>
							{lean}
						</Text>
					)}
				</div>
			</div>

			<div className="flex gap-[1.2rem]">
				<button type="button" disabled={pending} onClick={() => decide("no")} className={cn(answerButton, "border-2 border-profile-ink bg-white")}>
					No
				</button>
				<button type="button" disabled={pending} onClick={() => decide("yes")} className={cn(answerButton, "border-3 border-white bg-profile-yellow")}>
					Yes
				</button>
			</div>
			<div aria-live="polite" className="flex flex-col gap-[0.8rem]">
				{error && <Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-profile-red">{error}</Text>}
				<Text className="text-center font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-profile-ink">
					Or swipe the card, right for yes and left for no
				</Text>
			</div>
		</div>
	);
};

export default ProfilePreferences;
