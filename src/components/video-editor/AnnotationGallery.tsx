import type { CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, BoundingBox } from "@/components/ui/icons";
import { useScopedT } from "@/contexts/I18nContext";
import { type AnnotationInsert, TEXT_STYLES } from "./annotationGalleryItems";
import { type LogoInsert, LogoSection } from "./layout/LogoSection";
import { deleteTextPreset, useTextPresets } from "./textPresetStore";
import type { AnnotationType } from "./types";

type Props = {
	disabled: boolean;
	onAdd: (type: AnnotationType, insert: AnnotationInsert) => void;
	onAddLogo?: (insert: LogoInsert) => void;
	onAddKeys?: () => void;
};

function Tile({
	label,
	disabled,
	onClick,
	children,
}: {
	label: string;
	disabled: boolean;
	onClick: () => void;
	children: ReactNode;
}) {
	return (
		<Button
			variant="outline"
			disabled={disabled}
			onClick={onClick}
			aria-label={label}
			className="flex h-20 min-w-0 flex-col gap-1.5 rounded-xl px-1"
		>
			<span className="flex h-9 items-center justify-center">{children}</span>
			<span className="max-w-full truncate text-[11px] text-muted-foreground">{label}</span>
		</Button>
	);
}

const SAMPLE: CSSProperties = { fontSize: 13, fontWeight: 700, padding: "3px 10px" };

export function AnnotationGallery({ disabled, onAdd, onAddLogo, onAddKeys }: Props) {
	const te = useScopedT("editing");
	const t = useScopedT("editor");
	const presets = useTextPresets();
	return (
		<div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-6 custom-scrollbar">
			<section className="space-y-2">
				<h3 className="text-sm font-medium">{te("galleryText", "Text")}</h3>
				<div className="grid grid-cols-3 gap-2">
					{TEXT_STYLES.map((item) => (
						<Tile
							key={item.id}
							label={te(item.labelKey, item.fallback)}
							disabled={disabled}
							onClick={() =>
								onAdd("text", {
									style: item.style,
									size: item.size,
									content:
										item.id === "step" ? "" : te("enterText", "Enter text..."),
								})
							}
						>
							<span style={{ ...SAMPLE, ...item.sample }}>
								{item.id === "step" ? "1" : "Text"}
							</span>
						</Tile>
					))}
				</div>
			</section>
			{presets.length > 0 && (
				<section className="space-y-2">
					<h3 className="text-sm font-medium">{te("galleryMine", "My styles")}</h3>
					<div className="grid grid-cols-3 gap-2">
						{presets.map((preset) => (
							<div key={preset.id} className="group relative grid min-w-0">
								<Tile
									label={preset.name}
									disabled={disabled}
									onClick={() =>
										onAdd("text", {
											style: preset.style,
											size: preset.size,
											motion: preset.motion,
											content:
												preset.style.variant === "step"
													? ""
													: te("enterText", "Enter text..."),
										})
									}
								>
									<span
										style={{
											...SAMPLE,
											color: preset.style.color,
											background: preset.style.backgroundColor,
											borderRadius: 6,
											fontFamily: preset.style.fontFamily,
										}}
									>
										Text
									</span>
								</Tile>
								<button
									type="button"
									className="absolute end-1 top-1 hidden size-5 place-items-center rounded-full bg-background text-xs text-muted-foreground group-hover:grid"
									aria-label={te("presetDelete", "Delete style")}
									title={te("presetDelete", "Delete style")}
									onClick={() => deleteTextPreset(preset.id)}
								>
									×
								</button>
							</div>
						))}
					</div>
				</section>
			)}
			<section className="space-y-2">
				<h3 className="text-sm font-medium">{te("galleryShape", "Shapes and masks")}</h3>
				<div className="grid grid-cols-3 gap-2">
					<Tile
						label={t("annotations.arrow")}
						disabled={disabled}
						onClick={() => onAdd("figure", {})}
					>
						<ArrowRight className="size-6" aria-hidden="true" />
					</Tile>
					<Tile
						label={te("mask", "Mask")}
						disabled={disabled}
						onClick={() => onAdd("blur", {})}
					>
						<BoundingBox className="size-6" aria-hidden="true" />
					</Tile>
				</div>
			</section>
			{onAddKeys && (
				<section className="space-y-2">
					<h3 className="text-sm font-medium">{te("keysTitle", "Pressed keys")}</h3>
					<p className="text-xs text-muted-foreground">
						{te(
							"keysHint",
							"Shortcuts only, never what you type. New recordings only.",
						)}
					</p>
					<Button
						variant="outline"
						size="sm"
						className="w-full"
						disabled={disabled}
						onClick={onAddKeys}
					>
						{te("keysAdd", "Show pressed keys")}
					</Button>
				</section>
			)}
			{onAddLogo && <LogoSection disabled={disabled} onAdd={onAddLogo} />}
		</div>
	);
}
