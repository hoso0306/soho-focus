import { describe, expect, it } from "vitest";
import { MIN_THUMB_PX, startForThumb, thumbGeometry } from "./scrollbarMath";

describe("timeline scrollbar", () => {
	it("sizes and places the thumb from the visible range", () => {
		expect(thumbGeometry(1000, 0, 25_000, 100_000)).toEqual({ left: 0, width: 250 });
		expect(thumbGeometry(1000, 75_000, 25_000, 100_000)).toEqual({ left: 750, width: 250 });
	});

	it("keeps a tiny thumb grabbable and still reaches the end", () => {
		const thumb = thumbGeometry(500, 0, 100, 1_000_000);
		expect(thumb.width).toBe(MIN_THUMB_PX);
		expect(startForThumb(500 - MIN_THUMB_PX, 500, 100, 1_000_000)).toBe(999_900);
	});

	it("turns a dragged position back into a start time and stays inside the video", () => {
		expect(startForThumb(375, 1000, 25_000, 100_000)).toBe(37_500);
		expect(startForThumb(-50, 1000, 25_000, 100_000)).toBe(0);
		expect(startForThumb(5000, 1000, 25_000, 100_000)).toBe(75_000);
	});
});
