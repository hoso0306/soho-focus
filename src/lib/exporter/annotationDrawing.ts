import { splitTypedText } from "@/components/video-editor/annotationTextPresets";
/// <reference lib="es2022.intl" />

import { type AnnotationRegion, type ArrowDirection } from "@/components/video-editor/types";
import { drawSquircleOnCanvas, SQUIRCLE_RADIUS_SCALE } from "@/lib/geometry/squircle";
import { drawTextVariant } from "./annotationTextVariants";

const ARROW_PATHS: Record<ArrowDirection, string[]> = {
	up: ["M 50 20 L 50 80", "M 50 20 L 35 35", "M 50 20 L 65 35"],
	down: ["M 50 20 L 50 80", "M 50 80 L 35 65", "M 50 80 L 65 65"],
	left: ["M 80 50 L 20 50", "M 20 50 L 35 35", "M 20 50 L 35 65"],
	right: ["M 20 50 L 80 50", "M 80 50 L 65 35", "M 80 50 L 65 65"],
	"up-right": ["M 25 75 L 75 25", "M 75 25 L 60 30", "M 75 25 L 70 40"],
	"up-left": ["M 75 75 L 25 25", "M 25 25 L 40 30", "M 25 25 L 30 40"],
	"down-right": ["M 25 25 L 75 75", "M 75 75 L 70 60", "M 75 75 L 60 70"],
	"down-left": ["M 75 25 L 25 75", "M 25 75 L 30 60", "M 25 75 L 40 70"],
};

function parseSvgPath(
	pathString: string,
	scaleX: number,
	scaleY: number,
): Array<{ cmd: string; args: number[] }> {
	const commands: Array<{ cmd: string; args: number[] }> = [];
	const parts = pathString.trim().split(/\s+/);

	let i = 0;
	while (i < parts.length) {
		const cmd = parts[i];
		if (cmd === "M" || cmd === "L") {
			const x = parseFloat(parts[i + 1]) * scaleX;
			const y = parseFloat(parts[i + 2]) * scaleY;
			commands.push({ cmd, args: [x, y] });
			i += 3;
		} else {
			i++;
		}
	}

	return commands;
}

export function renderArrow(
	ctx: CanvasRenderingContext2D,
	direction: ArrowDirection,
	color: string,
	strokeWidth: number,
	x: number,
	y: number,
	width: number,
	height: number,
	_scaleFactor: number,
) {
	const paths = ARROW_PATHS[direction];
	if (!paths) return;

	ctx.save();
	ctx.translate(x, y);

	const padding = 8 * _scaleFactor;
	const availableWidth = Math.max(0, width - padding * 2);
	const availableHeight = Math.max(0, height - padding * 2);

	const scale = Math.min(availableWidth / 100, availableHeight / 100);

	const offsetX = padding + (availableWidth - 100 * scale) / 2;
	const offsetY = padding + (availableHeight - 100 * scale) / 2;

	ctx.translate(offsetX, offsetY);

	ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
	ctx.shadowBlur = 8 * scale;
	ctx.shadowOffsetX = 0;
	ctx.shadowOffsetY = 4 * scale;

	ctx.strokeStyle = color;
	ctx.lineWidth = strokeWidth * scale;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";

	ctx.beginPath();

	for (const pathString of paths) {
		const commands = parseSvgPath(pathString, scale, scale);

		for (const { cmd, args } of commands) {
			if (cmd === "M") {
				ctx.moveTo(args[0], args[1]);
			} else if (cmd === "L") {
				ctx.lineTo(args[0], args[1]);
			}
		}
	}

	ctx.stroke();

	ctx.restore();
}

/** Fitted and decorated text fills the region; other text keeps its own size. */
function fillsRegion(style: AnnotationRegion["style"]) {
	return Boolean(style.fit || style.variant);
}

function wrapText(ctx: CanvasRenderingContext2D, content: string, availableWidth: number) {
	const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
	const lines: string[] = [];
	let brokeWord = false;
	for (const rawLine of content.split("\n")) {
		if (!rawLine) {
			lines.push("");
			continue;
		}
		const words = rawLine.split(/(\s+)/);
		let current = "";
		for (const word of words) {
			if (ctx.measureText(current + word).width <= availableWidth) {
				current += word;
				continue;
			}
			if (current) lines.push(current);
			current = "";
			const token = word.trimStart();
			if (ctx.measureText(token).width > availableWidth) brokeWord = true;
			// Match preview word breaking without splitting an emoji or combining mark.
			for (const { segment } of segmenter.segment(token)) {
				if (current && ctx.measureText(current + segment).width > availableWidth) {
					lines.push(current);
					current = "";
				}
				current += segment;
			}
		}
		if (current) lines.push(current);
	}
	return { lines, brokeWord };
}

const fittedSizes = new WeakMap<AnnotationRegion, { key: string; size: number }>();

export function getAnnotationTextLayout(
	ctx: CanvasRenderingContext2D,
	annotation: AnnotationRegion,
	width: number,
	height: number,
	scaleFactor: number,
) {
	const style = annotation.style;
	const fontAt = (size: number) =>
		`${style.fontStyle === "italic" ? "italic" : "normal"} ${style.fontWeight === "bold" ? "bold" : "normal"} ${size}px ${style.fontFamily}`;
	const containerPadding = 8 * scaleFactor;
	const fills = fillsRegion(style);
	let scaledFontSize = style.fontSize * scaleFactor;
	const key = `${width}x${height}:${typeof document === "undefined" ? "" : document.fonts?.check(fontAt(32))}`;
	const cached = fittedSizes.get(annotation);
	if (fills && cached?.key === key) {
		scaledFontSize = cached.size;
	} else if (fills) {
		// A circle only has room for its shorter side; a bubble keeps space for its tail.
		const boxWidth = style.variant === "step" ? Math.min(width, height) : width;
		const boxHeight = style.variant === "bubble" ? height * 0.8 : height;
		let low = 1;
		let high = Math.max(1, boxHeight);
		for (let step = 0; step < 14; step++) {
			const size = (low + high) / 2;
			ctx.font = fontAt(size);
			const wrapped = wrapText(ctx, annotation.content, Math.max(1, boxWidth - size * 1.2));
			const fits =
				!wrapped.brokeWord && wrapped.lines.length * size * 1.4 + size * 0.5 <= boxHeight;
			if (fits) low = size;
			else high = size;
		}
		scaledFontSize = low;
		fittedSizes.set(annotation, { key, size: low });
	}
	const font = fontAt(scaledFontSize);
	ctx.font = font;
	const availableWidth = fills
		? (style.variant === "step" ? Math.min(width, height) : width) - scaledFontSize * 1.2
		: width - containerPadding * 2 - scaledFontSize * 0.4;
	const { lines } = wrapText(ctx, annotation.content, Math.max(1, availableWidth));
	const lineHeight = scaledFontSize * 1.4;
	const contentHeight = Math.max(1, lines.length) * lineHeight + scaledFontSize * 0.2;
	const top = Math.max(containerPadding, (height - contentHeight) / 2);
	return {
		lines,
		font,
		scaledFontSize,
		lineHeight,
		startY: top + scaledFontSize * 0.1 + lineHeight / 2,
		height: fills ? height : Math.max(height, top + contentHeight + containerPadding),
	};
}

export function renderText(
	ctx: CanvasRenderingContext2D,
	annotation: AnnotationRegion,
	x: number,
	y: number,
	width: number,
	height: number,
	scaleFactor: number,
	/** Typewriter effect: how many characters are visible. Omit to draw all. */
	chars?: number,
) {
	const style = annotation.style;

	ctx.save();

	const layout = getAnnotationTextLayout(ctx, annotation, width, height, scaleFactor);
	const { scaledFontSize, lineHeight, lines } = layout;
	ctx.font = layout.font;
	ctx.textBaseline = "middle";

	const containerPadding = 8 * scaleFactor;

	let textX = x;

	if (style.textAlign === "center") {
		textX = x + width / 2;
		ctx.textAlign = "center";
	} else if (style.textAlign === "right") {
		textX = x + width - containerPadding;
		ctx.textAlign = "right";
	} else {
		textX = x + containerPadding;
		ctx.textAlign = "left";
	}

	const startY = y + layout.startY;

	const filled = style.backgroundColor && style.backgroundColor !== "transparent";
	const variant = style.variant ?? (style.fit && filled ? "box" : undefined);
	if (variant) {
		drawTextVariant(
			ctx,
			{ ...style, variant },
			lines,
			{ x, y, width, height },
			scaledFontSize,
			chars,
		);
		ctx.restore();
		return;
	}

	let remaining = chars;

	lines.forEach((line, index) => {
		const currentY = startY + index * lineHeight;

		if (style.backgroundColor && style.backgroundColor !== "transparent") {
			const metrics = ctx.measureText(line);
			const verticalPadding = scaledFontSize * 0.1;
			const horizontalPadding = scaledFontSize * 0.2;
			const borderRadius = 4 * scaleFactor;

			let bgX = textX - horizontalPadding;
			const bgWidth = metrics.width + horizontalPadding * 2;

			const contentHeight = scaledFontSize * 1.4;
			const bgHeight = contentHeight + verticalPadding * 2;
			const bgY = currentY - bgHeight / 2;

			if (style.textAlign === "center") {
				bgX = textX - bgWidth / 2;
			} else if (style.textAlign === "right") {
				bgX = textX - bgWidth;
			}

			ctx.fillStyle = style.backgroundColor;
			drawSquircleOnCanvas(ctx, {
				x: bgX,
				y: bgY,
				width: bgWidth,
				height: bgHeight,
				radius: borderRadius * SQUIRCLE_RADIUS_SCALE,
			});
			ctx.fill();
		}

		ctx.fillStyle = style.color;
		if (remaining === undefined) {
			ctx.fillText(line, textX, currentY);
		} else {
			// Anchor on the full line so typed characters do not shift as more appear.
			const [typed, hidden] = splitTypedText(line, remaining);
			remaining -= Array.from(new Intl.Segmenter().segment(line)).length;
			const fullWidth = ctx.measureText(line).width;
			const align = ctx.textAlign;
			const offset = align === "center" ? fullWidth / 2 : align === "right" ? fullWidth : 0;
			ctx.textAlign = "left";
			ctx.fillText(typed, textX - offset, currentY);
			ctx.textAlign = align;
			remaining = hidden ? 0 : Math.max(0, remaining);
		}

		if (style.textDecoration === "underline") {
			const metrics = ctx.measureText(line);
			let underlineX = textX;
			const underlineY = currentY + scaledFontSize * 0.15;

			if (style.textAlign === "center") {
				underlineX = textX - metrics.width / 2;
			} else if (style.textAlign === "right") {
				underlineX = textX - metrics.width;
			}

			ctx.strokeStyle = style.color;
			ctx.lineWidth = Math.max(1, scaledFontSize / 16);
			ctx.beginPath();
			ctx.moveTo(underlineX, underlineY);
			ctx.lineTo(underlineX + metrics.width, underlineY);
			ctx.stroke();
		}
	});

	ctx.restore();
}
