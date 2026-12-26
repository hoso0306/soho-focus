import { expect, it } from "vitest";
import { shortcutLabel } from "./keys";

it("names shortcuts and never typed text", () => {
	expect(shortcutLabel({ keycode: 46, ctrlKey: true })).toBe("Ctrl + C");
	expect(shortcutLabel({ keycode: 31, ctrlKey: true, shiftKey: true })).toBe("Ctrl + Shift + S");
	expect(shortcutLabel({ keycode: 63 })).toBe("F5");
	expect(shortcutLabel({ keycode: 28 })).toBe("Enter");
	for (const keycode of [2, 16, 30, 44, 57, 14]) {
		expect(shortcutLabel({ keycode })).toBeNull();
		expect(shortcutLabel({ keycode, shiftKey: true })).toBeNull();
	}
	expect(shortcutLabel({ keycode: 18, ctrlKey: true, altKey: true }, true)).toBeNull();
});
