import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const logoUrl = `${import.meta.env.BASE_URL}app-icons/recordlymac-512.png`;

/** A button that opens a small card with the SOHO FOCUS logo and one line about it. */
export function SohoInfoButton({
	message,
	label,
	className,
	icon = false,
	children,
}: {
	message: string;
	label: string;
	className?: string;
	icon?: boolean;
	children: ReactNode;
}) {
	const [open, setOpen] = useState(false);
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					isIconOnly={icon}
					className={className}
					title={message}
					aria-label={label}
					onPress={() => setOpen(true)}
				>
					{children}
				</Button>
			</DialogTrigger>
			<DialogContent className="max-w-sm">
				<div className="flex flex-col items-center gap-4 p-6 text-center">
					<img src={logoUrl} alt="SOHO FOCUS" className="size-20" />
					<DialogTitle>{message}</DialogTitle>
				</div>
			</DialogContent>
		</Dialog>
	);
}
