import { BrowserWindow } from "electron";

const SPLASH_MS = 1600;

const page = `<!doctype html><meta charset="utf-8"><body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#111827;color:#fff;font:700 30px 'Segoe UI',sans-serif;letter-spacing:3px">
<svg width="120" height="120" viewBox="0 0 160 160"><rect width="160" height="160" rx="36" fill="#F59E0B"/><g fill="none" stroke="#1F2937" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="9" d="M30 52V30H52M108 30H130V52M130 108V130H108M52 130H30V108"/><path stroke-width="14" d="M102 58C90 46 58 48 58 65C58 82 102 76 102 96C102 114 68 114 56 102"/></g></svg>SOHO FOCUS</body>`;

/** A short brand screen over the starting app. It takes no focus and closes by itself. */
export function showSplash() {
	const splash = new BrowserWindow({
		width: 420,
		height: 280,
		frame: false,
		resizable: false,
		focusable: false,
		skipTaskbar: true,
		alwaysOnTop: true,
		center: true,
		backgroundColor: "#111827",
		webPreferences: { sandbox: true, contextIsolation: true },
	});
	void splash.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(page)}`);
	setTimeout(() => {
		if (!splash.isDestroyed()) splash.destroy();
	}, SPLASH_MS);
}
