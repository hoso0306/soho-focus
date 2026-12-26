import { describe, expect, it } from "vitest";
import { splitAlpha } from "./annotationBoxStyle";

describe("splitAlpha", () => {
	it("reads rgba, 8 digit hex and solid colours", () => {
		expect(splitAlpha("rgba(17, 17, 17, 0.88)")).toEqual({
			color: "rgb(17, 17, 17)",
			alpha: 0.88,
		});
		expect(splitAlpha("#2563EB80").color).toBe("#2563EB");
		expect(splitAlpha("#2563EB")).toEqual({ color: "#2563EB", alpha: 1 });
	});
});
