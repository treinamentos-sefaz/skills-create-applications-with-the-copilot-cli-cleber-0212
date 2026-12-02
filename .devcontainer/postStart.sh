#!/usr/bin/env bash
set -euo pipefail

# Garanta que haja um terminal na área do editor a cada início do contêiner.
code --command workbench.action.createTerminalEditor >/dev/null 2>&1 || true
