import type { AnnotationMotion, MotionKey } from "./annotationMotion";

export type TextPresetId = "slide" | "pop" | "typing";

export const TEXT_PRESET_IDS: TextPresetId[] = ["slide", "pop", "typing"];

const key = (atMs: number, changes: Partial<MotionKey> = {}): MotionKey => ({
	atMs,
	dx: 0,
	dy: 0,
	scale: 1,
	rotation: 0,
	opacity: 1,
	...changes,
});

const motion = (easing: AnnotationMotion["easing"], keys: MotionKey[]): AnnotationMotion => ({
	anchor: "overlay",
	trigger: "start",
	easing,
	keys,
});

const EXIT_MS = 300;

const round = (value: number) => Math.round(value * 1000) / 1000;

/** Samples a curve into keys, so playback can follow it with straight segments. */
function sampled(durationMs: number, at: (t: number) => Partial<MotionKey>): MotionKey[] {
	const steps = 24;
	return Array.from({ length: steps + 1 }, (_, i) =>
		key(Math.round((durationMs * i) / steps), i === steps ? {} : at(i / steps)),
	);
}

export function textPresetMotion(id: TextPresetId): AnnotationMotion {
	const fadeIn = (t: number) => round(Math.min(1, t * 2.5));
	switch (id) {
		case "slide":
			return {
				...motion(
					"linear",
					// Fast start, long gentle landing.
					sampled(600, (t) => ({ dy: round(4 * (1 - t) ** 4), opacity: fadeIn(t) })),
				),
				exitMs: EXIT_MS,
			};
		case "pop":
			return {
				...motion(
					"linear",
					// A damped spring: one soft overshoot, then it settles.
					sampled(650, (t) => ({
						scale: round(1 - 0.4 * Math.exp(-6 * t) * Math.cos(10 * t)),
						opacity: fadeIn(t),
					})),
				),
				exitMs: EXIT_MS,
			};
		case "typing":
			// The long tail keeps the typing clock intact when a cut splits the text.
			return {
				...motion("linear", [key(0), key(60000)]),
				typeMs: 60,
				exitMs: EXIT_MS,
			};
	}
}

export function activeTextPreset(current: AnnotationMotion | undefined): TextPresetId | null {
	if (!current) return null;
	if (current.typeMs) return "typing";
	if (current.keys[0].dy > 0) return "slide";
	return current.keys[0].scale < 1 ? "pop" : null;
}

/** Splits text after `chars` visible characters, keeping accented letters whole. */
export function splitTypedText(text: string, chars: number): [string, string] {
	const parts = Array.from(new Intl.Segmenter().segment(text), (part) => part.segment);
	return [parts.slice(0, chars).join(""), parts.slice(chars).join("")];
}
