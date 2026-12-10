#!/usr/bin/env bash
# Option+Shift+Enter (skhd): bring Spotifast onto the current space, floating on top.
# Pressing it again while Spotifast is showing on this space hides it.
#
# Only windows yabai can actually control (has-ax-reference) are used: after a
# window is closed or minimized yabai can keep stale "ghost" entries for it, and
# acting on those fails silently.
set -uo pipefail

APP="Spotifast"
YABAI=/opt/homebrew/bin/yabai

if ! pgrep -xq "$APP"; then
  open -a "$APP"
  exit 0
fi

cur_space=$($YABAI -m query --spaces --space | jq '.index')

# Prefer a visible window on the current space, then any non-minimized one, then a minimized one.
win=$($YABAI -m query --windows | jq -c --arg app "$APP" --argjson cur "$cur_space" '
  [.[] | select(.app == $app and .["has-ax-reference"] == true)]
  | sort_by(
      (if .space == $cur and .["is-visible"] then 0 else 1 end),
      (if .["is-minimized"] then 1 else 0 end))
  | first // empty')

if [ -z "$win" ]; then
  # Running without a usable window (closed, or only ghost entries): reopen it.
  open -a "$APP"
  exit 0
fi

id=$(jq '.id' <<<"$win")
hidden=$(jq '.["is-hidden"]' <<<"$win")
minimized=$(jq '.["is-minimized"]' <<<"$win")
visible=$(jq '.["is-visible"]' <<<"$win")
space=$(jq '.space' <<<"$win")

if [ "$hidden" = false ] && [ "$minimized" = false ] && [ "$visible" = true ] && [ "$space" = "$cur_space" ]; then
  osascript -e "tell application \"System Events\" to set visible of process \"$APP\" to false"
  exit 0
fi

if [ "$hidden" = true ]; then
  osascript -e "tell application \"System Events\" to set visible of process \"$APP\" to true"
fi
if [ "$minimized" = true ]; then
  $YABAI -m window --deminimize "$id"
fi
[ "$space" = "$cur_space" ] || $YABAI -m window "$id" --space "$cur_space"
$YABAI -m window "$id" --sub-layer above 2>/dev/null || true
$YABAI -m window --focus "$id" || open -a "$APP"
