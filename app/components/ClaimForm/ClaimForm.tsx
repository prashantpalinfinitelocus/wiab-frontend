"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

import { claimAwardAction } from "@/app/actions/claim";
import { lookupPincodeAction } from "@/app/actions/pincode";
import { FieldError } from "@/app/components/ProfileDetailsForm/ProfileDetailsForm";
import type { Award } from "@/app/lib/api-types";
import { rewardArt } from "@/app/lib/rewards";
import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const lock = asset("/profile2/ic-lock.svg");

type ClaimFormProps = {
	award: Award;
	/** The player's login number (10 digits), shown locked. */
	mobile: string;
	/** Prefilled from the profile. */
	name?: string;
	email?: string;
	className?: string;
};

type Values = { name: string; email: string; address1: string; address2: string; landmark: string; pincode: string; city: string; state: string };
type Photo = { name: string; size: number; base64: string };
type Side = "front" | "back";
type Errors = Partial<Record<keyof Values | Side | "consent" | "form", string>>;

/** Photos larger than this are refused before shrinking (Figma: "Max file size 5 MB"). */
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
/** The long side of a photo after shrinking: plenty to read an ID, small enough to send. */
const PHOTO_EDGE = 1600;

const box = "flex h-[4.8rem] w-full items-center gap-[0.8rem] rounded-[1.2rem] border border-profile-ink/20 bg-white px-[1.4rem] focus-within:border-profile-green";
const input = "min-w-0 flex-1 bg-transparent font-aktiv text-[1.4rem] leading-[2rem] font-medium text-profile-ink outline-none placeholder:text-profile-ink/50";
const sectionLabel = "font-aktiv text-[1.1rem] leading-[1.6rem] font-bold text-profile-ink uppercase";

const SPECIAL = /[#@!$%^*_+=<>{}[\]~`|\\]/;

/** Same rules as the API (domain.ClaimDetails.Normalize), so a form that passes here passes there. */
function validate(v: Values, photos: Partial<Record<Side, Photo>>, consent: boolean): Errors {
	const e: Errors = {};
	if (!/^\p{L}[\p{L} .'-]{1,49}$/u.test(v.name.trim())) e.name = "Please enter a valid name.";
	if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(v.email.trim())) e.email = "Invalid email address";
	for (const k of ["address1", "address2"] as const) {
		if (!v[k].trim()) e[k] = "Required";
		else if (SPECIAL.test(v[k])) e[k] = "Special characters like # @ ! are not allowed";
	}
	if (!/^[1-9]\d{5}$/.test(v.pincode.trim())) e.pincode = "Required";
	if (!v.city.trim()) e.city = "Required";
	if (!v.state.trim()) e.state = "Required";
	if (!photos.front) e.front = "Required";
	if (!photos.back) e.back = "Required";
	if (!consent) e.consent = "Please accept to continue";
	return e;
}

/** Reads an image file, scales it to PHOTO_EDGE on the long side and re-encodes it as JPEG; base64 without prefix. */
async function shrinkPhoto(file: File): Promise<string> {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, PHOTO_EDGE / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(bitmap.width * scale);
	canvas.height = Math.round(bitmap.height * scale);
	canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();
	return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
}

/** A copy of `obj` without `keys`. */
const omit = <T extends object>(obj: T, ...keys: string[]): T => Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k))) as T;

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** "23 : 59 : 42" until the claim window closes. */
function useCountdown(until: string) {
	const [left, setLeft] = useState(() => Math.max(0, new Date(until).getTime() - Date.now()));
	useEffect(() => {
		const id = setInterval(() => setLeft(Math.max(0, new Date(until).getTime() - Date.now())), 1000);
		return () => clearInterval(id);
	}, [until]);
	const s = Math.floor(left / 1000);
	const pad = (n: number) => String(n).padStart(2, "0");
	return { done: left === 0, text: `${pad(Math.floor(s / 3600))} : ${pad(Math.floor((s % 3600) / 60))} : ${pad(s % 60)}` };
}

/** Claim your reward (Figma C1 empty, C2 ID uploaded, C3 filled, C4 errors): the countdown card, the delivery details
 * with city and state filled from the pin code, both sides of a government ID, consent and SUBMIT. */
const ClaimForm = ({ award, mobile, name = "", email = "", className }: ClaimFormProps) => {
	const router = useRouter();
	const countdown = useCountdown(award.claim_by);
	const [values, setValues] = useState<Values>({ name, email, address1: "", address2: "", landmark: "", pincode: "", city: "", state: "" });
	const [fromPin, setFromPin] = useState(false);
	const [photos, setPhotos] = useState<Partial<Record<Side, Photo>>>({});
	const [consent, setConsent] = useState(false);
	const [errors, setErrors] = useState<Errors>({});
	const [tried, setTried] = useState(false);
	const [pending, setPending] = useState(false);
	const art = rewardArt(award.kind);

	const set = (key: keyof Values) => (event: ChangeEvent<HTMLInputElement>) => {
		const raw = event.target.value;
		const value = key === "pincode" ? raw.replace(/\D/g, "").slice(0, 6) : raw;
		setValues((v) => ({ ...v, [key]: value }));
		if (errors[key]) setErrors((e) => omit(e, key));
		if (key === "city" || key === "state") setFromPin(false);
	};

	// Six digits: fill city and state from India Post (the player can still edit them).
	const pin = values.pincode;
	useEffect(() => {
		if (pin.length !== 6) return;
		let live = true;
		void lookupPincodeAction(pin).then((place) => {
			if (!live || !place) return;
			setValues((v) => ({ ...v, city: place.city, state: place.state }));
			setFromPin(true);
			setErrors((e) => omit(e, "city", "state", "pincode"));
		});
		return () => {
			live = false;
		};
	}, [pin]);

	const pick = (side: Side) => async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file) return;
		if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setErrors((e) => ({ ...e, [side]: "Upload a JPG, PNG or WEBP photo." }));
		if (file.size > MAX_PHOTO_BYTES) return setErrors((e) => ({ ...e, [side]: "Max file size is 5 MB." }));
		try {
			const base64 = await shrinkPhoto(file);
			setPhotos((p) => ({ ...p, [side]: { name: file.name, size: file.size, base64 } }));
			setErrors((e) => omit(e, side));
		} catch {
			setErrors((e) => ({ ...e, [side]: "This photo could not be read. Try another one." }));
		}
	};

	const complete = Object.keys(validate(values, photos, consent)).length === 0;

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (pending) return;
		setTried(true);
		const next = validate(values, photos, consent);
		setErrors(next);
		if (Object.keys(next).length) return;
		setPending(true);
		const res = await claimAwardAction(award.id, {
			...values,
			consent,
			id_front: photos.front!.base64,
			id_back: photos.back!.base64,
		});
		setPending(false);
		if (!res.ok) return setErrors({ form: res.message });
		router.refresh(); // the page now shows the ticket
	};

	const field = (key: keyof Values, placeholder: string, opts: { inputMode?: "email" | "numeric" | "text"; autoComplete?: string; className?: string } = {}) => (
		<div className={cn("flex min-w-0 flex-col gap-[0.6rem]", opts.className)}>
			<div className={cn(box, errors[key] && "border-profile-red focus-within:border-profile-red")}>
				<input
					aria-label={placeholder.replaceAll("*", "")}
					value={values[key]}
					onChange={set(key)}
					placeholder={placeholder}
					inputMode={opts.inputMode}
					autoComplete={opts.autoComplete}
					aria-invalid={errors[key] ? true : undefined}
					className={input}
				/>
			</div>
			{errors[key] && <FieldError message={errors[key]!} />}
		</div>
	);

	const upload = (side: Side, label: string) => {
		const photo = photos[side];
		return (
			<div className="flex flex-col gap-[0.8rem]">
				<Text Tag="span" className={sectionLabel}>
					Government ID ({label})*
				</Text>
				{photo ? (
					<div className={cn(box, "h-[5.6rem]")}>
						<span className="flex size-[3.2rem] shrink-0 items-center justify-center rounded-[0.8rem] bg-profile-green/12">
							<Icon name="document" className="size-[1.8rem] text-profile-green" />
						</span>
						<span className="flex min-w-0 flex-1 flex-col">
							<Text Tag="span" className="truncate font-aktiv text-[1.3rem] leading-[1.8rem] font-bold text-profile-ink">
								ID {side}.jpg
							</Text>
							<Text Tag="span" className="font-aktiv text-[1.1rem] leading-[1.4rem] font-medium text-profile-ink/60">
								{mb(photo.size)}, {photo.name.split(".").pop()?.toUpperCase()}
							</Text>
						</span>
						<button type="button" aria-label={`Remove ID ${side}`} onClick={() => setPhotos((p) => omit(p, side))} className="flex size-[3.2rem] items-center justify-center">
							<Icon name="close" className="size-[1.8rem] text-profile-ink" />
						</button>
					</div>
				) : (
					<label
						className={cn(
							"flex h-[6.4rem] cursor-pointer items-center gap-[1.2rem] rounded-[1.2rem] border border-dashed px-[1.4rem]",
							errors[side] ? "border-profile-red" : "border-profile-ink/30",
						)}
					>
						<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={pick(side)} className="sr-only" />
						<span className="flex size-[3.6rem] shrink-0 items-center justify-center rounded-[0.8rem] bg-sprite-yellow">
							<Icon name="camera" className="size-[2rem] text-profile-ink" />
						</span>
						<span className="flex flex-col">
							<Text Tag="span" className="font-aktiv text-[1.3rem] leading-[1.8rem] font-bold text-profile-ink">
								Upload {side} side
							</Text>
							<Text Tag="span" className="font-aktiv text-[1.1rem] leading-[1.4rem] font-medium text-profile-ink/60">
								Tap to browse. Max file size 5 MB.
							</Text>
						</span>
					</label>
				)}
				{errors[side] && <FieldError message={errors[side]!} />}
			</div>
		);
	};

	return (
		<form onSubmit={submit} noValidate className={cn("flex flex-col gap-[1.6rem]", className)}>
			{/* Countdown card on its yellow and green plates. */}
			<div className="relative isolate">
				<span aria-hidden className="absolute inset-0 -z-10 translate-x-[0.4rem] translate-y-[0.6rem] rotate-1 rounded-[1.6rem] bg-sprite-yellow" />
				<div className="flex items-center gap-[1.2rem] rounded-[1.6rem] bg-white p-[1.2rem] shadow-[0_0.4rem_1.2rem_rgba(0,82,33,0.1)]">
					<Image src={art} alt="" style={{ width: `${art.width / 30}rem` }} className="h-auto shrink-0" />
					<div className="flex min-w-0 flex-1 flex-col">
						<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-profile-ink">
							Claim your {award.title} within
						</Text>
						<div className="flex items-end gap-[0.8rem]">
							<Text Tag="span" aria-live="off" className="font-aktiv text-[2.4rem] leading-[3rem] font-black text-sprite-ink italic tabular-nums">
								{countdown.text}
							</Text>
							<Text Tag="span" className="pb-[0.4rem] font-aktiv text-[1rem] leading-[1.2rem] font-medium text-profile-ink/70">
								to avoid forfeiting
							</Text>
						</div>
					</div>
				</div>
			</div>

			{/* The details card on its stack. */}
			<div className="relative isolate">
				<span aria-hidden className="absolute inset-0 -z-10 -translate-x-[0.4rem] translate-y-[0.8rem] -rotate-1 rounded-[2rem] bg-sprite-green" />
				<span aria-hidden className="absolute inset-0 -z-10 translate-x-[0.4rem] translate-y-[0.6rem] rotate-1 rounded-[2rem] bg-sprite-yellow" />
				<div className="flex flex-col gap-[1.2rem] rounded-[2rem] bg-white p-[1.6rem]">
					{field("name", "Enter your full name*", { autoComplete: "name" })}
					<div className={cn(box, "focus-within:border-profile-ink/20")}>
						<Text Tag="span" aria-hidden className="font-aktiv text-[1.4rem] font-medium text-profile-ink">
							+91
						</Text>
						<span aria-hidden className="h-[2.4rem] w-px bg-profile-ink/20" />
						<input aria-label="Mobile number" readOnly value={mobile} className={input} />
						<Image src={lock} alt="Can’t be changed" className="size-[1.8rem]" />
					</div>
					{field("email", "Enter your email ID*", { inputMode: "email", autoComplete: "email" })}
					{field("address1", "Enter your address line 1*", { autoComplete: "address-line1" })}
					{field("address2", "Enter your address line 2*", { autoComplete: "address-line2" })}
					{field("landmark", "Landmark (optional)")}
					{field("pincode", "Pincode*", { inputMode: "numeric", autoComplete: "postal-code" })}
					<div className="flex items-start gap-[1.2rem]">
						{field("city", "City", { className: "flex-1", autoComplete: "address-level2" })}
						{field("state", "State", { className: "flex-1", autoComplete: "address-level1" })}
					</div>
					{fromPin && (
						<Text className="flex gap-[1.6rem] font-aktiv text-[1.1rem] font-medium text-profile-green">
							<span>✓ From pincode</span>
							<span>✓ From pincode</span>
						</Text>
					)}

					{upload("front", "front side")}
					{upload("back", "back side")}
					<Text className="font-aktiv text-[1.1rem] leading-[1.6rem] font-medium text-profile-ink/70">
						{photos.front && photos.back ? "✓ Both sides uploaded." : "Aadhaar, voter ID, driving licence or passport. Make sure your name and photo are clear."}
					</Text>

					<label className="flex cursor-pointer items-start gap-[1rem]">
						<input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="peer sr-only" />
						<span
							aria-hidden
							className={cn(
								"mt-[0.2rem] flex size-[2rem] shrink-0 items-center justify-center rounded-[0.4rem] border-2",
								consent ? "border-profile-green bg-profile-green text-white" : errors.consent ? "border-profile-red" : "border-profile-ink/40",
								"peer-focus-visible:outline-2 peer-focus-visible:outline-profile-green",
							)}
						>
							{consent && <Icon name="check" className="size-[1.4rem]" />}
						</span>
						<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.8rem] font-medium text-profile-ink">
							I agree to share my details with fulfillment partner to deliver my reward.
						</Text>
					</label>
					{errors.consent && <FieldError message={errors.consent} />}

					<button
						type="submit"
						disabled={pending || countdown.done}
						className={cn(
							"flex h-[4.8rem] w-full items-center justify-center rounded-full font-aktiv text-[1.5rem] leading-[2rem] font-black text-white uppercase transition-colors",
							complete || tried ? "bg-profile-green" : "bg-profile-green/40",
							"disabled:opacity-60",
						)}
					>
						{pending ? "Submitting…" : countdown.done ? "Claim window closed" : "Submit"}
					</button>
					<div aria-live="polite">{errors.form && <FieldError message={errors.form} />}</div>
				</div>
			</div>
		</form>
	);
};

export default ClaimForm;
