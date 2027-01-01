#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="/workspaces/Firework"
ACTIVE_FILE="$ROOT_DIR/.active_project"
PROJECTS_DIR="$ROOT_DIR/projects"
mkdir -p "$PROJECTS_DIR"
cmd="${1:-status}"; name="${2:-}"
case "$cmd" in
  new) [ -z "$name" ] && exit 1; mkdir -p "$PROJECTS_DIR/$name"; [ ! -f "$PROJECTS_DIR/$name/TASKS.md" ] && printf "# Projekt: %s\n\n## Aufgabenliste\n- [ ] Aufgabe 1\n" "$name" > "$PROJECTS_DIR/$name/TASKS.md"; touch "$PROJECTS_DIR/$name/PROGRESS.md"; echo "$name" > "$ACTIVE_FILE"; echo "Aktiv: $name" ;;
  use) [ ! -d "$PROJECTS_DIR/$name" ] && exit 1; echo "$name" > "$ACTIVE_FILE"; echo "Aktiv: $name" ;;
  list) ls -1 "$PROJECTS_DIR" ;;
  serve) A=$(cat "$ACTIVE_FILE" 2>/dev/null || echo ""); D="$ROOT_DIR"; [ -n "$A" ] && [ -d "$PROJECTS_DIR/$A" ] && D="$PROJECTS_DIR/$A"; pkill -f "http-server.*5501" 2>/dev/null || true; nohup npx http-server "$D" -p 5501 -c-1 > "$ROOT_DIR/server.log" 2>&1 & echo "Server 5501: $D" ;;
  *) echo "Aktiv: $(cat "$ACTIVE_FILE" 2>/dev/null || echo '(Root)')" ;;
esac
