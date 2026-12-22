# Changelog

## [0.1.1]

### Fixed

- The **Add view…** command now lives in the session frame's command scope, so it still works when focus is on the **+**
  trigger (for example after closing the menu with Escape).
- Closing a command-opened add-view menu with Escape restores focus to where it was before, instead of leaving the focus
  ring on **+**.

## [0.1.0]

### Added

- **Add view…** command (`umarahzamy.sessionnew.add`): opens the focused pane group's "+" add-view menu.
- While that menu is open, Alt+J / Alt+K move DOM focus through enabled menu items and Enter activates the focused one.
