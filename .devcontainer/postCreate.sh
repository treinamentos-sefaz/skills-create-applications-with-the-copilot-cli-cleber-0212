#!/usr/bin/env bash
set -euo pipefail

echo "Configurando o terminal para abrir na área do editor..."

# Abra o terminal como última ação da inicialização.
code --command workbench.action.createTerminalEditor >/dev/null 2>&1 || true
