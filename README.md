# Session add view

A small Pi Roam plugin adding one command for a session area's **+**:

- **Add view…** (`umarahzamy.sessionnew.add`) — clicks the focused pane group's **+**, opening its **Add view** menu:
  openable side views (Files, Terminals, Changes), the session's unopened things, then **New…**.
  While that menu is open, **Alt+J** / **Alt+K** move focus through its enabled items and **Enter** opens the focused
  item (the real DOM focus on `role=menuitem`, so screen readers announce it; arrow keys and Escape stay the menu's own).

Bind it in `keybindings.json`:

```json
{
  "umarahzamy.sessionnew.add": {
    "add": ["mod+; c"]
  }
}
```

## Install

```sh
pi-roam plugin install https://github.com/umarahzamy/pi-roam-session-new
```
