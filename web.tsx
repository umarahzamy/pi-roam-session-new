// The plugin on the page: the Add view command and a hidden side entry whose `commands` component registers it in the
// session frame's command scope, outside the individual panes. That way the command is reachable wherever focus is in
// the session (the composer, a view, or the "+" trigger that Base UI focuses after Escape), while the side entry never
// appears in the "+" menu (`opens: "open"`).

import type { SessionId } from "@earendil-works/pi-roam/v1";
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { AddIcon, type Command, command, plugin, useCommand } from "@earendil-works/pi-roam/v1/web";
import { SessionParts, type SideCommandsProps, sidePart } from "@earendil-works/pi-roam/v1/web/transcript";
import { openAddViewMenu } from "./add-menu.ts";
import { messages } from "./messages.ts";
import { sessionNewPlugin } from "./plugin.ts";

/** Add view…: the focused pane group's "+" menu (open views and unopened things, then New…). */
export const AddView: Command = {
	id: sessionNewPlugin.id("add"),
	title: messages.message("add"),
};

/** The invisible side entry whose command handler the session frame mounts (`SessionCommands`). */
const CommandsPart = plugin("umarahzamy.sessionnew").sidePart<undefined>("commands");

/** The session's coding area, matched by its session frame so another placed frame cannot be picked by mistake. */
function areaOf(session: SessionId): HTMLElement | null {
	for (const frame of document.querySelectorAll<HTMLElement>("[data-coding-session]")) {
		if (frame.dataset.codingSession === session) return frame.querySelector<HTMLElement>("[data-coding-area]");
	}
	return document.querySelector<HTMLElement>("[data-coding-area]");
}

/** Mounted in the session frame's command scope, drawing nothing; opens the add-view menu for this session. */
function AddViewCommands({ session }: SideCommandsProps<undefined>) {
	useCommand(AddView, () => {
		openAddViewMenu(areaOf(session));
	});
	return null;
}

export default defineFacet((_host, self) => {
	command(self, AddView);
	self.contribute(SessionParts, [
		sidePart({
			token: CommandsPart,
			title: messages.message("add"),
			icon: AddIcon,
			component: () => null,
			opens: "open",
			commands: AddViewCommands,
		}),
	]);
	self.contribute(Translations, messages.translations);
});
