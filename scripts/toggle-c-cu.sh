#!/bin/zsh -f
set -o pipefail

notify() {
  osascript -e 'on run argv' -e 'display notification (item 1 of argv) with title "c + cu"' -e 'end run' "$1"
}

# Ignore overlapping presses. The OS releases the lock on exit.
zmodload zsh/system || exit 1
lock="${TMPDIR:?}/toggle-c-cu.lock"
: >> "$lock" || exit 1
zsystem flock -t 0 "$lock" || exit 0

# Match exactly these two GPT partitions on one external drive, even after
# disk renumbering or unmounting. Never act on a name alone.
drive_state() {
  diskutil list -plist external physical | plutil -convert json -o - - | jq -er '
    [ .AllDisksAndPartitions[]
      | [.Partitions[]? | select(.Content != "EFI")] as $parts
      | select(($parts | map(.DiskUUID) | sort) == [
          "148222DD-5EB3-42D4-A9F8-EE4D276A2C98",
          "90192D59-86D8-4E39-8A87-01A318E8791F"
        ])
      | [.DeviceIdentifier, ($parts | map(select(.MountPoint)) | length)]
    ] | select(length == 1) | .[0] | @tsv'
}

if ! read -r disk mounted < <(drive_state); then
  notify 'Drive not uniquely identified. Check the USB connection.'
  exit 1
fi

# Eject would take the device offline and prevent the next press from mounting it.
if (( mounted )); then
  action=unmountDisk
  expected=0
  message='Both volumes unmounted.'
else
  action=mountDisk
  expected=2
  message='Both volumes mounted.'
fi

if diskutil "$action" "$disk" && [[ $(drive_state) == "$disk"$'\t'"$expected" ]]; then
  notify "$message"
else
  notify 'Toggle incomplete. Check Finder for open files or missing volumes.'
  exit 1
fi
