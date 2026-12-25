import { describe, expect, it } from "vitest";
import { normalizeAnnotationMotion, resolveAnnotationMotion } from "./annotationMotion";
import {
	activeTextPreset,
	splitTypedText,
	TEXT_PRESET_IDS,
	textPresetMotion,
} from "./annotationTextPresets";
import type { AnnotationRegion } from "./types";

const region = (motion: AnnotationRegion["motion"]) =>
	({
		type: "text",
		startMs: 1000,
		position: { x: 10, y: 20 },
		size: { width: 30, height: 10 },
		motion,
	}) as AnnotationRegion;

describe("text presets", () => {
	it("survive project normalization and are recognised again", () => {
		for (const id of TEXT_PRESET_IDS) {
			const restored = normalizeAnnotationMotion(textPresetMotion(id));
			expect(restored).toEqual(textPresetMotion(id));
			expect(activeTextPreset(restored)).toBe(id);
		}
	});

	it("slides up into the authored position", () => {
		const item = region(textPresetMotion("slide"));
		expect(resolveAnnotationMotion(item, 1000)).toMatchObject({ y: 28, opacity: 0 });
		expect(resolveAnnotationMotion(item, 2000)).toMatchObject({ y: 20, opacity: 1 });
	});

	it("reveals one character every 60 ms", () => {
		const item = region(textPresetMotion("typing"));
		expect(resolveAnnotationMotion(item, 1000).chars).toBe(0);
		expect(resolveAnnotationMotion(item, 1180).chars).toBe(3);
	});

	it("types twice as fast at 2x speed", () => {
		const item = region({ ...textPresetMotion("typing"), playbackRate: 2 });
		expect(resolveAnnotationMotion(item, 1180).chars).toBe(6);
	});

	it("keeps Vietnamese accented letters whole", () => {
		expect(splitTypedText("Ti\u1ebfng".normalize("NFD"), 3)[0].normalize("NFC")).toBe(
			"Ti\u1ebf",
		);
	});
});
