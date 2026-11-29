#!/bin/bash
# Installs dependencies at the start of Claude Code cloud sessions so tests,
# lint and build work immediately. No-op on local machines.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR"

if [ -f package.json ]; then
  if ! command -v pnpm >/dev/null 2>&1; then
    npm install -g pnpm >/dev/null 2>&1
  fi
  pnpm install --frozen-lockfile 2>/dev/null || pnpm install
fi
