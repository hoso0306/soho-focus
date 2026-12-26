import type { CSSProperties } from "react";
import type { AnnotationSize, AnnotationTextStyle } from "./types";

export type AnnotationInsert = {
	style?: Partial<AnnotationTextStyle>;
	size?: AnnotationSize;
	content?: string;
	motion?: import("./types").AnnotationRegion["motion"];
};

type TextStyleItem = {
	id: "plain" | "box" | "bubble" | "glass" | "neon" | "step";
	labelKey: string;
	fallback: string;
	style: Partial<AnnotationTextStyle>;
	size: AnnotationSize;
	sample: CSSProperties;
};

const base: Partial<AnnotationTextStyle> = {
	color: "#FFFFFF",
	backgroundColor: "transparent",
	fontWeight: "bold",
	fontSize: 48,
	textAlign: "center",
	fontFamily: "Inter, system-ui, sans-serif",
	fit: true,
};
const size = { width: 30, height: 10 };

export const TEXT_STYLES: TextStyleItem[] = [
	{
		id: "plain",
		labelKey: "textStylePlain",
		fallback: "Plain",
		style: base,
		size,
		sample: { color: "var(--foreground)" },
	},
	{
		id: "box",
		labelKey: "textStyleBox",
		fallback: "Dark box",
		style: { ...base, variant: "box", backgroundColor: "rgba(17, 17, 17, 0.88)" },
		size,
		sample: { color: "#fff", background: "#111", borderRadius: 6 },
	},
	{
		id: "bubble",
		labelKey: "textStyleBubble",
		fallback: "Bubble",
		style: { ...base, variant: "bubble", color: "#6D28D9", backgroundColor: "#E6DBFF" },
		size,
		sample: { color: "#6D28D9", background: "#E6DBFF", borderRadius: 99 },
	},
	{
		id: "glass",
		labelKey: "textStyleGlass",
		fallback: "Glass",
		style: { ...base, variant: "glass", backgroundColor: "rgba(255, 255, 255, 0.28)" },
		size,
		sample: {
			color: "#fff",
			background: "rgba(128, 128, 128, 0.55)",
			border: "1px solid #fff",
			borderRadius: 6,
		},
	},
	{
		id: "neon",
		labelKey: "textStyleNeon",
		fallback: "Neon",
		style: { ...base, variant: "neon", color: "#FF5FB0", backgroundColor: "#2A0A1C" },
		size,
		sample: {
			color: "#FF5FB0",
			background: "#2A0A1C",
			border: "1px solid #FF5FB0",
			boxShadow: "0 0 8px #FF5FB0",
			borderRadius: 6,
		},
	},
	{
		id: "step",
		labelKey: "textStyleStep",
		fallback: "Step number",
		style: { ...base, variant: "step", backgroundColor: "#2563EB" },
		size: { width: 7, height: 12.4 },
		sample: {
			color: "#fff",
			background: "#2563EB",
			borderRadius: 99,
			width: 30,
			height: 30,
			display: "grid",
			placeItems: "center",
			padding: 0,
		},
	},
];
