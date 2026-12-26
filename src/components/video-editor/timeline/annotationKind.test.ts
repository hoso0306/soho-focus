import { expect, it } from "vitest";
import { keystrokeAnnotations } from "../annotations/keystrokes";
import { createAnnotation, readAnnotations } from "../annotations/model";
import { annotationKind } from "./annotationKind";

const make = (input: object) =>
	createAnnotation({ id: "a", startMs: 0, endMs: 1000, type: "text", ...input });

it("tells the kinds apart, also after a project is reopened", () => {
	const [key] = keystrokeAnnotations([{ timeMs: 10, label: "F5" }], [], []);
	const regions = [
		make({}),
		make({ style: { variant: "step" } }),
		make(key),
		make({ type: "figure" }),
		make({ type: "image", pinned: { corner: "tr", width: 10, opacity: 1, aspect: 1 } }),
	];
	expect(
		readAnnotations(JSON.parse(JSON.stringify(regions))).map((r) => annotationKind(r)),
	).toEqual(["text", "step", "keys", "figure", "logo"]);
});
