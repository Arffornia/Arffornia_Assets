#!/usr/bin/env bash
# headless Chrome under a memory limit, one at a time
export TMP_DET="${TMP_DET:?}"
exec systemd-run --user --scope --unit="arf-det-$$" -q -p MemoryMax=4G -p MemorySwapMax=0 env DBUS_SESSION_BUS_ADDRESS=unix:path=/dev/null timeout "${T:-280}" node "$(dirname "$0")/render.mjs" "$@"
