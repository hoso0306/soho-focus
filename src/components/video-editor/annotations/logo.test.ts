import { expect, it } from "vitest";
import { logoRect, readPinnedLogo } from "./logo";
import { applyAnnotationCommand, createAnnotation, readAnnotations } from "./model";

const logo = { corner: "br", width: 10, opacity: 0.8, aspect: 2 } as const;

it("keeps the logo inside its corner at any video size", () => {
	expect(logoRect(logo, 1000, 500)).toEqual({ x: 875, y: 425, width: 100, height: 50 });
	expect(logoRect({ ...logo, corner: "tl" }, 2000, 1000)).toMatchObject({ x: 50, y: 50 });
});

it("survives saving and reopening a project", () => {
	const region = createAnnotation({ id: "l", type: "image", content: "data:x", pinned: logo });
	const saved = applyAnnotationCommand([], { op: "insert", regions: [region] });
	expect(readAnnotations(JSON.parse(JSON.stringify(saved)))[0].pinned).toEqual(logo);
	expect(readPinnedLogo({ corner: "middle" })).toBeUndefined();
});
