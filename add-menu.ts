// Opening the add-view menu (the session area's "+") and its list's keyboard focus: Alt+J / Alt+K move the real DOM
// focus among the menu's enabled items (so the screen reader announces each one and Base UI keeps its highlight),
// and Enter opens the focused item. Arrow keys and Escape stay Base UI's own. When Escape closes a menu opened by the
// command, focus goes back to where it was before (the composer), not to the "+" trigger Base UI would focus and ring.

/** The add-view menu's markup attributes (the coding app's `add-view.tsx` and `strip-picker.tsx`). */
const MENU = "[data-coding-add-menu]";
const ITEM = '[role="menuitem"]';
const TRIGGER = "[data-coding-add]";
const FOCUSED_GROUP_TRIGGER = "[data-pane-group][data-focused] [data-coding-add]";

/** The add-view trigger of `area`: the focused pane group's, else the one drawn (the phone strip's). */
export function addTriggerIn(area: HTMLElement): HTMLElement | undefined {
	const focused = area.querySelector<HTMLElement>(FOCUSED_GROUP_TRIGGER);
	if (focused !== null) return focused;
	return area.querySelector<HTMLElement>(TRIGGER) ?? undefined;
}

/** One menu's enabled items, in order. */
function enabledItems(menu: HTMLElement): HTMLElement[] {
	return [...menu.querySelectorAll<HTMLElement>(ITEM)].filter(
		(item) => !item.matches(":disabled") && item.getAttribute("aria-disabled") !== "true",
	);
}

/** Where focus was before the command clicked the trigger, so Escape can put it back. */
type Restore = { readonly trigger: HTMLElement; readonly previous: Element | null };

/** The current menu's key listener cleanup, stopped before another opening (the menu's own close stops it too). */
let activeKeys: (() => void) | undefined;

/** Opens the add-view menu for `area` (if it isn't open) and adds Alt+J/K and Enter handling to its list. */
export function openAddViewMenu(area: HTMLElement | null): void {
	if (area === null) return;
	const document = area.ownerDocument;
	let restore: Restore | undefined;
	if (document.querySelector(MENU) === null) {
		const trigger = addTriggerIn(area);
		if (trigger === undefined) return;
		restore = { trigger, previous: document.activeElement };
		trigger.click();
	}
	activeKeys?.();
	activeKeys = navigateMenu(document, restore);
}

/** Puts focus back after Escape closed a command-opened menu, if Base UI left it on the "+" trigger. */
function restoreAfterEscape(document: Document, restore: Restore): void {
	const run = () => {
		// A menu opened again meanwhile owns the focus.
		if (document.querySelector(MENU) !== null) return;
		if (document.activeElement !== restore.trigger) return;
		const previous = restore.previous;
		if (previous instanceof HTMLElement || previous instanceof SVGElement) {
			if (previous !== restore.trigger && previous.isConnected) previous.focus({ preventScroll: true });
		}
		if (document.activeElement === restore.trigger) restore.trigger.blur();
	};
	// Base UI restores focus to the trigger on a frame of its own; check again after it has.
	requestAnimationFrame(() => requestAnimationFrame(run));
}

/** Alt+J/K focus and Enter activation while the add-view menu is open; stops when it closes (or never opened). */
function navigateMenu(document: Document, restore?: Restore): () => void {
	let stopped = false;
	let sawMenu = document.querySelector(MENU) !== null;
	let closedByEscape = false;
	let timer: ReturnType<typeof setTimeout> | undefined;

	const stop = () => {
		if (stopped) return;
		stopped = true;
		document.removeEventListener("keydown", keydown, true);
		observer.disconnect();
		if (timer !== undefined) clearTimeout(timer);
		if (activeKeys === stop) activeKeys = undefined;
		if (closedByEscape && restore !== undefined) restoreAfterEscape(document, restore);
	};

	const keydown = (event: KeyboardEvent) => {
		if (event.isComposing) return;
		const menu = document.querySelector<HTMLElement>(MENU);
		if (menu === null) return;
		if (event.key === "Escape" && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
			closedByEscape = true;
			// Base UI closes the menu and handles the press; we only remember how it closed.
			return;
		}
		const items = enabledItems(menu);
		if (items.length === 0) return;
		const focused = document.activeElement;
		const active = focused instanceof HTMLElement && items.includes(focused) ? focused : undefined;

		if (event.altKey && !event.ctrlKey && !event.metaKey && (event.code === "KeyJ" || event.code === "KeyK")) {
			event.preventDefault();
			event.stopImmediatePropagation();
			const at = active === undefined ? -1 : items.indexOf(active);
			const next =
				at === -1
					? event.code === "KeyJ"
						? 0
						: items.length - 1
					: (at + (event.code === "KeyJ" ? 1 : -1) + items.length) % items.length;
			const item = items[next];
			if (item === undefined) return;
			item.focus({ preventScroll: true });
			item.scrollIntoView({ block: "nearest" });
			return;
		}

		if ((event.key === "Enter" || event.code === "NumpadEnter") && active !== undefined) {
			// The items are divs (`role=menuitem`): a browser doesn't click them on Enter by itself. One activation.
			event.preventDefault();
			event.stopImmediatePropagation();
			active.click();
		}
	};

	const observer = new MutationObserver(() => {
		if (document.querySelector(MENU) !== null) sawMenu = true;
		else if (sawMenu) stop();
	});
	document.addEventListener("keydown", keydown, true);
	observer.observe(document.documentElement, { childList: true, subtree: true });
	// A menu that never opened (a trigger gone, a press the menu refused): stop listening shortly after.
	timer = setTimeout(() => {
		if (!sawMenu) stop();
	}, 1500);
	return stop;
}
