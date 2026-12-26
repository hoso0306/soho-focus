import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addOverlays, overlays } from "./media.mjs";

const item = {
	type: "text",
	text: "Bước 1",
	startMs: 0,
	endMs: 2000,
	x: 10,
	y: 10,
	width: 30,
	height: 10,
};

async function add(extra) {
	const editor = { clipRegions: [{ startMs: 0, endMs: 5000 }] };
	await addOverlays(editor, overlays.parse([{ ...item, ...extra }]), undefined, Error);
	return editor.annotationRegions[0];
}

describe("text looks and effects", () => {
	it("keeps plain text as before", async () => {
		const region = await add({});
		assert.deepEqual(region.style, {
			fontSize: 44,
			color: "#ffffff",
			backgroundColor: "transparent",
		});
		assert.equal(region.motion, undefined);
	});

	it("applies a gallery look, overrides and an effect", async () => {
		const region = await add({
			look: "neon",
			effect: "pop",
			speed: 2,
			cornerRadius: 100,
			backgroundOpacity: 40,
		});
		assert.partialDeepStrictEqual(region.style, {
			variant: "neon",
			fit: true,
			color: "#FF5FB0",
			boxRadius: 100,
			boxOpacity: 40,
		});
		assert.partialDeepStrictEqual(region.motion, { playbackRate: 2, exitMs: 300 });
	});
});
