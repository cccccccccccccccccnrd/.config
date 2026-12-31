# Pi Roam — cnrd

## Fresh Mac

1. Copy this directory to `~/.config/pi/roam-setup/` (or check out the dotfiles). Install Pi Roam and sign in as the owner. Install Comic Code locally from your licensed copy; otherwise a monospace fallback is used.
2. In **Plugins → Add plugin**, add the local folder `~/.config/pi/roam-setup/detuned` (use the full path if needed). Alternatively, with the CLI installed, run `pi-roam plugin install "$HOME/.config/pi/roam-setup/detuned"`. Do this once, not both. The current Mac already uses this folder directly.
3. Set Appearance to Dark or System. The plugin matches the original account ID or an owner named `Cnrd`; if your profile has a different name, change `me.name`'s comparison in `detuned/web.tsx` before installing. cnrd overrides the palette even with Light selected. Disable the plugin to restore the stock appearance.
4. On Mac, use Cmd-minus / Cmd-plus for 2 percentage point changes; Cmd-0 returns to the zoom captured the first time this version runs. The baseline and current zoom are saved per browser, not in this repo. A fresh install with no saved zoom starts at 96% (two 2-point steps below 100%). The shared text size is `--detuned-size` in `detuned/theme.module.css`.

## Optional projects

`projects.json` lists the original ten local Herdr mappings. Copy or clone the actual working folders separately. Review the mappings (four use your entire home directory), then ask Pi Roam in Global:

> Read ~/.config/pi/roam-setup/projects.json. Expand ~ to my home. Create missing private Coding projects on This device with these names and existing folders. Skip missing folders and report name conflicts. Ask for temporary access if needed. Do not copy any data.

This is not a Pi database backup. No credentials, SSH connections, sessions, provider logins, font files or working files are included. Add remote machines in Settings separately. Only install plugin source you trust. After editing a registered plugin, apply the changes from Pi Roam.

## Machine sidebar and Multi termi

Install `sidebar-order` and `terminal-splits` as separate local sources in Plugins, just like cnrd. Both can also run without the theme. They apply to the Pi's Coding app; order, folds and splits are saved per person and browser. Machine membership comes from each project's session defaults. The plugins do not move folders, change project settings or connect to a new host.

- Drag top-level project names within a machine, or drag machine headers to reorder groups. Option + ↑ / ↓ moves a focused row. Click a machine header to collapse it. Empty machines show immediately. Use + New project… and choose that machine in the location picker.
- Inside a session, use the + next to Chat → Direct (Inter)action. Start a terminal or use the latest existing one. ⌘D adds a shell at the right, ⌘⇧D below. New shells use the session location. ⌘⌥L toggles the native terminal picker for new shells, existing terminals and other machines.
- Drag the divider to resize, double-click to halve, or use the arrow keys on a focused divider. Up to 16 tiles per session. ⌘⌥X closes the focused split, not the process; the native terminal list's kill button ends a process. To move the whole grid beside or below Chat, drag the Direct (Inter)action tab to that edge.
- The sidebar uses Roam's project row markup and the grid uses the installed Terminals view's New control. If a Roam update changes those hooks, switch off the affected plugin and use stock Coding or Terminals until updated.
- When a shell exits, its split closes automatically. The last pane stays open for the exit status and restart action.

## Model endpoints

For the default Pi instance, copy `~/.config/pi/server/default/models.json` as well. Export `KITEGG_API_KEY` and `KICONNECT_NRW_API_KEY` in the server user's login shell using a private source outside the dotfiles repo. Roam reads the file live; select `kitegg` or `kiconnect` in the model picker. No API keys are stored in this configuration.

## Prompt history

Install `~/.config/pi/roam-setup/prompt-history` as a local plugin. In a session, ↑ on the first line recalls your own earlier prompts from the loaded conversation. ↓ on the last line moves forward to your unsent draft. Editing a recalled prompt makes it the new draft. Recall is text-only; it does not reattach files or save a separate history on disk.

Send `/clear` to hide earlier messages in just the current chat panel. `/unclear` or reopening the panel restores them. Neither command changes the session, model context, prompt recall or stored messages. Both appear in `/` suggestions.

## Side-by-side agents and chat scrolling

Install [Tiles](https://github.com/nwyin/pi-roam-tiles) via Plugins → Add plugin using the reviewed source `git:github.com/nwyin/pi-roam-tiles@0a2730d5729daff63077956604690068ce7ff858` (0.4.0). Option-click a session in the sidebar to open beside, or press ⌘; then Enter for a fresh chat beside. ⌘; then F toggles fill, ⌘; then O keeps just the active tile. Each tile uses a native session frame, including its own terminal panes. Tile layouts are saved on-device.

Install `~/.config/pi/roam-setup/follow-fix` as a local source. This standalone adaptation of [Chat follow fix](https://github.com/vantuh/pi-roam-plugins/tree/877b1835804268a62e27bf72b46b9624b10eaf4e/follow-fix) (MIT, see `follow-fix/LICENSE`) removes the monorepo wrapper dependency and bounds the scroll button lookup to the current chat. It replaces the previous prompt-history scroll workaround. Recheck after Roam upgrades and disable it if native follow is fixed.
