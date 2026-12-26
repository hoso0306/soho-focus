import { expect, it } from "vitest";
import { keystrokeAnnotations } from "./keystrokes";
import { createAnnotation } from "./model";

it("places shortcuts on the timeline without doubling them", () => {
	const keys = [
		{ timeMs: 1000, label: "Ctrl + C" },
		{ timeMs: 1500, label: "Ctrl + V" },
	];
	const added = keystrokeAnnotations(keys, [], []);
	expect(added.map((r) => [r.startMs, r.endMs])).toEqual([
		[1000, 1500],
		[1500, 2700],
	]);
	const existing = added.map((r, i) => createAnnotation({ ...r, id: `k${i}` }));
	expect(keystrokeAnnotations(keys, [], existing)).toEqual([]);
});
