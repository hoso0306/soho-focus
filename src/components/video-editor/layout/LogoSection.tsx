import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useScopedT } from "@/contexts/I18nContext";
import { loadAppSetting, saveAppSetting } from "@/lib/appSettings";
import type { PinnedLogo } from "../annotations/logo";

const KEY = "soho.logo";
/** Longest side kept, so the project file stays small. */
const MAX_SIDE = 600;

export type LogoInsert = { content: string; logo: PinnedLogo };

async function readImage(file: File) {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(bitmap.width * scale));
	canvas.height = Math.max(1, Math.round(bitmap.height * scale));
	const context = canvas.getContext("2d");
	if (!context) throw new Error("No canvas");
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();
	return { content: canvas.toDataURL("image/png"), aspect: canvas.width / canvas.height };
}

const CORNERS = [
	["tl", "↖"],
	["tr", "↗"],
	["bl", "↙"],
	["br", "↘"],
] as const;

export function LogoSection({
	disabled,
	onAdd,
}: {
	disabled: boolean;
	onAdd: (insert: LogoInsert) => void;
}) {
	const te = useScopedT("editing");
	const input = useRef<HTMLInputElement>(null);
	const [saved, setSaved] = useState(() => loadAppSetting<LogoInsert>(KEY));
	const [corner, setCorner] = useState<PinnedLogo["corner"]>(saved?.logo.corner ?? "tr");
	const [width, setWidth] = useState(saved?.logo.width ?? 10);
	const [opacity, setOpacity] = useState(saved?.logo.opacity ?? 0.9);

	const add = (image: { content: string; aspect: number }) => {
		const insert = {
			content: image.content,
			logo: { corner, width, opacity, aspect: image.aspect },
		};
		saveAppSetting(KEY, insert);
		setSaved(insert);
		onAdd(insert);
	};

	const pick = async (file: File | undefined) => {
		if (!file) return;
		try {
			add(await readImage(file));
		} catch {
			toast.error(te("logoFailed", "Could not read this image."));
		}
	};

	return (
		<section className="space-y-2">
			<h3 className="text-sm font-medium">{te("logoTitle", "Corner logo")}</h3>
			<div className="grid grid-cols-4 gap-1">
				{CORNERS.map(([value, arrow]) => (
					<Button
						key={value}
						variant={corner === value ? "default" : "outline"}
						size="sm"
						aria-pressed={corner === value}
						aria-label={`${te("logoCorner", "Corner")} ${arrow}`}
						onClick={() => setCorner(value)}
					>
						{arrow}
					</Button>
				))}
			</div>
			<label className="flex items-center gap-2 text-xs text-muted-foreground">
				<span className="w-16">{te("logoSize", "Size")}</span>
				<input
					type="range"
					className="min-w-0 flex-1"
					min={4}
					max={30}
					value={width}
					onChange={(event) => setWidth(Number(event.target.value))}
				/>
				<span className="w-9 text-end">{width}%</span>
			</label>
			<label className="flex items-center gap-2 text-xs text-muted-foreground">
				<span className="w-16">{te("logoOpacity", "Opacity")}</span>
				<input
					type="range"
					className="min-w-0 flex-1"
					min={20}
					max={100}
					value={Math.round(opacity * 100)}
					onChange={(event) => setOpacity(Number(event.target.value) / 100)}
				/>
				<span className="w-9 text-end">{Math.round(opacity * 100)}%</span>
			</label>
			<div className="flex gap-2">
				<Button
					variant="outline"
					size="sm"
					className="flex-1"
					disabled={disabled}
					onClick={() => input.current?.click()}
				>
					{te("logoPick", "Choose image")}
				</Button>
				{saved && (
					<Button
						variant="outline"
						size="sm"
						className="flex-1"
						disabled={disabled}
						onClick={() => add({ content: saved.content, aspect: saved.logo.aspect })}
					>
						{te("logoUseSaved", "Use last logo")}
					</Button>
				)}
			</div>
			<input
				ref={input}
				type="file"
				accept="image/png,image/jpeg,image/webp,image/svg+xml"
				className="hidden"
				onChange={(event) => {
					void pick(event.target.files?.[0]);
					event.target.value = "";
				}}
			/>
		</section>
	);
}
