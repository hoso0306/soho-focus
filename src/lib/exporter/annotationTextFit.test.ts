import { describe, expect, it } from "vitest";
import { type AnnotationRegion, DEFAULT_ANNOTATION_STYLE } from "@/components/video-editor/types";
import { getAnnotationTextLayout } from "./annotationDrawing";

// Every character is half as wide as the font size.
const ctx = {
	font: "",
	measureText(text: string) {
		const size = Number(/([\d.]+)px/.exec(this.font)?.[1]);
		return { width: text.length * size * 0.5 };
	},
} as unknown as CanvasRenderingContext2D;

const region = {
	type: "text",
	content: "Xin chao",
	style: { ...DEFAULT_ANNOTATION_STYLE, fit: true },
} as AnnotationRegion;

describe("fitted text", () => {
	it("doubles with the region", () => {
		const small = getAnnotationTextLayout(ctx, region, 400, 100, 1);
		const large = getAnnotationTextLayout(ctx, region, 800, 200, 1);
		expect(large.scaledFontSize).toBeCloseTo(small.scaledFontSize * 2, 0);
		expect(large.height).toBe(200);
	});

	it("shrinks instead of breaking a word", () => {
		const layout = getAnnotationTextLayout(ctx, region, 100, 400, 1);
		expect(layout.lines.map((line) => line.trim())).toEqual(["Xin", "chao"]);
	});
});
