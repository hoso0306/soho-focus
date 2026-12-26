import { expect, it } from "vitest";
import { groupShift } from "./groupShift";

const items = [
	{ id: "a", startMs: 1000, endMs: 2000 },
	{ id: "b", startMs: 3000, endMs: 4000 },
	{ id: "c", startMs: 5000, endMs: 6000 },
];

it("moves the picked items together and stops at the ends of the video", () => {
	expect(groupShift(items, ["a", "b"], "a", { start: 1500, end: 2500 }, 10_000)).toEqual([
		{ id: "a", start: 1500, end: 2500 },
		{ id: "b", start: 3500, end: 4500 },
	]);
	expect(groupShift(items, ["a", "b"], "b", { start: 0, end: 1000 }, 10_000)[0].start).toBe(0);
});

it("leaves resizes and unpicked items to the normal path", () => {
	expect(groupShift(items, ["a", "b"], "a", { start: 1000, end: 2500 }, 10_000)).toEqual([]);
	expect(groupShift(items, ["a", "b"], "c", { start: 0, end: 1000 }, 10_000)).toEqual([]);
});
