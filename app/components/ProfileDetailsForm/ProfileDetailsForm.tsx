"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";

import { lookupPincodeAction } from "@/app/actions/pincode";
import { updateProfileAction } from "@/app/actions/profile";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const lock = asset("/profile2/ic-lock.svg");

/** Which client check a field runs (Figma 3830:19685 errors). */
export type FieldRule = "name" | "email" | "address" | "pincode";

export type DetailsField = {
	name: string;
	/** Accessible name; the design shows only the placeholder. */
	label: string;
	placeholder?: string;
	defaultValue?: string;
	type?: "text" | "email" | "tel";
	inputMode?: "text" | "email" | "tel" | "numeric";
	autoComplete?: string;
	maxLength?: number;
	required?: boolean;
	rule?: FieldRule;
	/** The login number: shown with +91 and a lock, never edited. */
	locked?: boolean;
	/** Fields sharing a row (City + State). */
	row?: string;
};

type Errors = Record<string, string>;

const SPECIAL = /[#@!$%^*_+=<>{}[\]~`|\\]/;

/** "" when the value passes; empty optional fields always pass. */
const check = (field: DetailsField, raw: string): string => {
	const value = raw.trim();
	if (!value) return field.required ? `Please enter your ${field.label.toLowerCase()}` : "";
	switch (field.rule) {
		case "name":
			return /^[\p{L} .'-]+$/u.test(value) ? "" : "Name can only contain letters";
		case "email":
			return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? "" : "Enter a valid email address";
		case "address":
			if (SPECIAL.test(value)) return "Special characters like # @ ! are not allowed";
			return value.length < 3 ? "Address must be at least 3 characters" : "";
		case "pincode":
			return /^[1-9]\d{5}$/.test(value) ? "" : "Enter a valid 6-digit pincode";
		default:
			return "";
	}
};

const boxClassName =
	"flex h-[5.2rem] w-full items-center gap-[0.8rem] rounded-[1.2rem] border border-profile-ink/20 bg-white px-[1.6rem] focus-within:border-profile-green";
const inputClassName =
	"min-w-0 flex-1 bg-transparent font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-profile-ink outline-none placeholder:text-profile-ink/50";

/** Red "!" tile and message under a field (Figma error / …). */
export const FieldError = ({ id, message, tone = "error" }: { id?: string; message: string; tone?: "error" | "info" }) => (
	<Text id={id} className={cn("flex items-start gap-[0.8rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold", tone === "error" ? "text-profile-red" : "text-profile-ink")}>
		<span
			aria-hidden
			className={cn(
				"flex size-[1.6rem] shrink-0 items-center justify-center rounded-[0.4rem] text-[1.2rem]",
				tone === "error" ? "bg-profile-red text-white" : "bg-profile-yellow text-profile-ink",
			)}
		>
			!
		</span>
		<span className="min-w-0 flex-1">{message}</span>
	</Text>
);

const Field = ({ field, error, onEdit, className }: { field: DetailsField; error?: string; onEdit: () => void; className?: string }) => {
	const errorId = `${field.name}-error`;
	if (field.locked) {
		return (
			<div className={cn(boxClassName, "focus-within:border-profile-ink/20", className)}>
				<Text Tag="span" aria-hidden className="font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-profile-ink">
					+91
				</Text>
				<span aria-hidden className="h-[2.4rem] w-px bg-profile-ink/20" />
				<input aria-label={field.label} name={field.name} readOnly defaultValue={field.defaultValue} className={inputClassName} />
				<Image src={lock} alt="Can’t be changed" className="size-[2rem]" />
			</div>
		);
	}
	return (
		<div className={cn("flex min-w-0 flex-col gap-[0.6rem]", className)}>
			<div className={cn(boxClassName, error && "border-profile-red focus-within:border-profile-red")}>
				<input
					aria-label={field.label}
					name={field.name}
					type={field.type ?? "text"}
					inputMode={field.inputMode}
					autoComplete={field.autoComplete}
					placeholder={field.placeholder}
					defaultValue={field.defaultValue}
					maxLength={field.maxLength}
					aria-invalid={error ? true : undefined}
					aria-describedby={error ? errorId : undefined}
					onChange={error ? onEdit : undefined}
					className={inputClassName}
				/>
			</div>
			{error && <FieldError id={errorId} message={error} />}
		</div>
	);
};

type ProfileDetailsFormProps = {
	fields: DetailsField[];
	/** The highlighted-fields state, for the accordion subtitle. */
	onInvalidChange?: (invalid: boolean) => void;
	className?: string;
};

/** Personal details (Figma 3805:28673 filled, 3830:18919 empty, 3830:19685 errors) and SAVE CHANGES. Six pincode digits
 * fill City and State from India Post, as on the claim form; both stay editable. */
const ProfileDetailsForm = ({ fields, onInvalidChange, className }: ProfileDetailsFormProps) => {
	const [errors, setErrors] = useState<Errors>({});
	const [pending, setPending] = useState(false);
	const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
	const formRef = useRef<HTMLFormElement>(null);

	const update = (next: Errors) => {
		setErrors(next);
		onInvalidChange?.(Object.keys(next).length > 0);
	};

	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (pending) return;
		const data = new FormData(event.currentTarget);
		const value = (name: string) => String(data.get(name) ?? "").trim();
		const next: Errors = {};
		for (const field of fields) {
			if (field.locked) continue;
			const message = check(field, value(field.name));
			if (message) next[field.name] = message;
		}
		update(next);
		setResult(null);
		if (Object.keys(next).length) return;
		setPending(true);
		const res = await updateProfileAction({
			name: value("name"),
			email: value("email"),
			city: value("city"),
			address1: value("address1"),
			address2: value("address2"),
			landmark: value("landmark"),
			pincode: value("pincode"),
			state: value("state"),
		});
		setPending(false);
		setResult(res.ok ? { ok: true, message: "Saved." } : { ok: false, message: res.message });
	};

	// Digits only in the pincode; at six, fill City and State unless the player has typed another pincode meanwhile.
	const onInput = (event: FormEvent<HTMLFormElement>) => {
		const input = event.target as HTMLInputElement;
		if (input.name !== "pincode") return;
		const pin = input.value.replace(/\D/g, "").slice(0, 6);
		if (pin !== input.value) input.value = pin;
		if (pin.length !== 6) return;
		void lookupPincodeAction(pin).then((place) => {
			const form = formRef.current;
			if (!place || !form || input.value !== pin) return;
			for (const [name, text] of [["city", place.city], ["state", place.state]] as const) {
				const field = form.elements.namedItem(name);
				if (field instanceof HTMLInputElement) field.value = text;
			}
			setErrors((current) => {
				const next = Object.fromEntries(Object.entries(current).filter(([key]) => key !== "city" && key !== "state"));
				onInvalidChange?.(Object.keys(next).length > 0);
				return next;
			});
		});
	};

	const clear = (name: string) => {
		update(Object.fromEntries(Object.entries(errors).filter(([key]) => key !== name)));
	};

	// Group consecutive fields that share a `row` (City + State).
	const rows: DetailsField[][] = [];
	for (const field of fields) {
		const last = rows.at(-1);
		if (field.row && last?.[0].row === field.row) last.push(field);
		else rows.push([field]);
	}

	return (
		<form ref={formRef} onSubmit={submit} onInput={onInput} noValidate className={cn("flex flex-col gap-[1.2rem]", className)}>
			{rows.map((row) =>
				row.length === 1 ? (
					<Field key={row[0].name} field={row[0]} error={errors[row[0].name]} onEdit={() => clear(row[0].name)} />
				) : (
					<div key={row[0].row} className="flex items-start gap-[1.6rem]">
						{row.map((field) => (
							<Field key={field.name} field={field} error={errors[field.name]} onEdit={() => clear(field.name)} className="flex-1" />
						))}
					</div>
				),
			)}
			<button
				type="submit"
				disabled={pending}
				className="flex h-[5.2rem] w-full items-center justify-center rounded-full bg-profile-green font-aktiv text-[1.6rem] leading-[2rem] font-black text-white uppercase disabled:opacity-60"
			>
				{pending ? "Saving…" : "Save changes"}
			</button>
			<div aria-live="polite">
				{result && (
					<Text className={cn("font-aktiv text-[1.2rem] leading-[1.6rem] font-bold", result.ok ? "text-profile-green" : "text-profile-red")}>{result.message}</Text>
				)}
			</div>
		</form>
	);
};

export default ProfileDetailsForm;
