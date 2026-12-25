import type { AnnotationMotion, MotionKey } from "./annotationMotion";
import type { AnnotationTextStyle } from "./types";

export type TextPresetId = "slide" | "pop" | "typing";

export const TEXT_PRESET_IDS: TextPresetId[] = ["slide", "pop", "typing"];

/** White text on a dark box, shared by every preset. */
export const TEXT_PRESET_STYLE: Partial<AnnotationTextStyle> = {
	color: "#FFFFFF",
	backgroundColor: "rgba(17, 17, 17, 0.88)",
	fontWeight: "bold",
};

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

export function textPresetMotion(id: TextPresetId): AnnotationMotion {
	switch (id) {
		case "slide":
			return motion("easeOut", [key(0, { dy: 8, opacity: 0 }), key(450)]);
		case "pop":
			return motion("smooth", [
				key(0, { scale: 0.3, opacity: 0 }),
				key(220, { scale: 1.18 }),
				key(340, { scale: 0.94 }),
				key(460),
			]);
		case "typing":
			// The long tail keeps the typing clock intact when a cut splits the text.
			return { ...motion("linear", [key(0), key(60000)]), typeMs: 60 };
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
